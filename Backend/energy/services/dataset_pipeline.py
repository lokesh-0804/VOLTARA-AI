from pathlib import Path
import numpy as np
import pandas as pd


REQUIRED_COLUMNS = ['timestamp', 'power_kw']
OPTIONAL_NUMERIC_COLUMNS = ['occupancy', 'temperature', 'electricity_price']
OPTIONAL_CATEGORICAL_COLUMNS = ['equipment', 'environment', 'operating_status']
COLUMN_ALIASES = {
    'temperature_c': 'temperature',
    'temp_c': 'temperature',
    'electricity_price_per_kwh': 'electricity_price',
    'tariff': 'electricity_price',
    'price_per_kwh': 'electricity_price',
}
ALL_EXPECTED_COLUMNS = REQUIRED_COLUMNS + OPTIONAL_NUMERIC_COLUMNS + OPTIONAL_CATEGORICAL_COLUMNS


def load_dataframe(file_path: str, file_format: str) -> pd.DataFrame:
    """Load a CSV or XLSX file into a Pandas DataFrame with normalized column names."""
    fmt = file_format.lower().lstrip('.')
    if fmt == 'csv':
        df = pd.read_csv(file_path)
    elif fmt in ('xlsx', 'xls'):
        df = pd.read_excel(file_path, engine='openpyxl')
    else:
        raise ValueError(f"Unsupported file format: .{fmt}. Only CSV and XLSX are supported.")

    df.columns = [str(col).strip().lower() for col in df.columns]
    return df


def _apply_column_aliases(df: pd.DataFrame) -> tuple[pd.DataFrame, dict]:
    """Map known column aliases (e.g. electricity_price_per_kwh -> electricity_price) without losing data."""
    renamed = {}
    working = df.copy()
    for src, target in COLUMN_ALIASES.items():
        if src in working.columns and target not in working.columns:
            renamed[src] = target
    if renamed:
        working = working.rename(columns=renamed)
    return working, renamed


def extract_preview_data(raw_df: pd.DataFrame, limit: int = 50) -> dict:
    """Extract the original dataset columns and first N rows for the UI preview table."""
    preview_df = raw_df.head(limit).copy()
    columns = list(preview_df.columns)
    # Convert values to JSON-safe Python primitives
    rows = []
    for _, row in preview_df.iterrows():
        record = {}
        for col in columns:
            val = row[col]
            if pd.isna(val):
                record[col] = None
            elif hasattr(val, 'isoformat'):
                record[col] = val.isoformat(sep=' ')
            elif isinstance(val, (np.integer,)):
                record[col] = int(val)
            elif isinstance(val, (np.floating,)):
                record[col] = round(float(val), 4)
            else:
                record[col] = str(val) if not isinstance(val, (int, float, bool)) else val
        rows.append(record)

    return {
        'columns': columns,
        'rows': rows,
        'total_rows': int(len(raw_df)),
        'showing_rows': int(len(rows)),
    }


def validate_dataframe(df: pd.DataFrame) -> dict:
    """
    Validate dataset schema, missing values, duplicates, invalid values, and data types.
    Returns a structured validation report without silently discarding data.
    """
    errors = []
    warnings = []

    if df.empty:
        errors.append('The uploaded file contains 0 rows.')
        return {
            'status': 'invalid',
            'is_valid': False,
            'errors': errors,
            'warnings': warnings,
            'total_rows_raw': 0,
            'detected_columns': list(df.columns),
            'mapped_aliases': {},
            'optional_columns_present': [],
            'missing_values': {},
            'duplicate_count': 0,
            'invalid_values': {},
            'dtype_issues': {},
        }

    raw_columns = list(df.columns)
    working, mapped_aliases = _apply_column_aliases(df)
    detected_columns = list(working.columns)

    missing_required = [col for col in REQUIRED_COLUMNS if col not in detected_columns]
    if missing_required:
        errors.append(
            f"Missing required column(s): {', '.join(missing_required)}. "
            f"Required columns are: timestamp, power_kw."
        )

    optional_present = [
        col for col in (OPTIONAL_NUMERIC_COLUMNS + OPTIONAL_CATEGORICAL_COLUMNS)
        if col in detected_columns
    ]

    relevant_cols = [c for c in ALL_EXPECTED_COLUMNS if c in detected_columns]
    missing_values = {
        col: int(working[col].isna().sum())
        for col in relevant_cols
        if int(working[col].isna().sum()) > 0
    }
    if missing_values:
        warnings.append(
            'Missing values detected: ' + ', '.join(f"{k} ({v})" for k, v in missing_values.items())
        )

    duplicate_count = int(working.duplicated().sum())
    if duplicate_count > 0:
        warnings.append(f"Found {duplicate_count} exact duplicate row(s).")

    dtype_issues = {}
    invalid_values = {}

    if 'timestamp' in detected_columns:
        parsed_ts = pd.to_datetime(working['timestamp'], errors='coerce')
        invalid_ts_count = int(parsed_ts.isna().sum() - working['timestamp'].isna().sum())
        if invalid_ts_count > 0:
            dtype_issues['timestamp'] = f"{invalid_ts_count} value(s) could not be parsed as valid dates/times."
            warnings.append(dtype_issues['timestamp'])
        if int(parsed_ts.notna().sum()) == 0:
            errors.append('Column "timestamp" has no valid date/time values.')

    if 'power_kw' in detected_columns:
        numeric_power = pd.to_numeric(working['power_kw'], errors='coerce')
        bad_power_types = int(numeric_power.isna().sum() - working['power_kw'].isna().sum())
        if bad_power_types > 0:
            dtype_issues['power_kw'] = f"{bad_power_types} non-numeric value(s) found in power_kw."
            warnings.append(dtype_issues['power_kw'])
        if int(numeric_power.notna().sum()) == 0:
            errors.append('Column "power_kw" has no valid numeric values.')
        else:
            negative_power = int((numeric_power < 0).sum())
            if negative_power > 0:
                invalid_values['power_kw_negative'] = negative_power
                warnings.append(f"Found {negative_power} negative power_kw value(s).")

    for col in OPTIONAL_NUMERIC_COLUMNS:
        if col in detected_columns:
            coerced = pd.to_numeric(working[col], errors='coerce')
            bad_types = int(coerced.isna().sum() - working[col].isna().sum())
            if bad_types > 0:
                dtype_issues[col] = f"{bad_types} non-numeric value(s) found in {col}."
                warnings.append(dtype_issues[col])
            if col == 'electricity_price':
                neg_price = int((coerced < 0).sum())
                if neg_price > 0:
                    invalid_values['electricity_price_negative'] = neg_price
                    warnings.append(f"Found {neg_price} negative electricity_price value(s).")
            if col == 'occupancy':
                neg_occ = int((coerced < 0).sum())
                if neg_occ > 0:
                    invalid_values['occupancy_negative'] = neg_occ
                    warnings.append(f"Found {neg_occ} negative occupancy value(s).")

    if errors:
        status = 'invalid'
    elif warnings:
        status = 'warnings'
    else:
        status = 'valid'

    return {
        'status': status,
        'is_valid': len(errors) == 0,
        'errors': errors,
        'warnings': warnings,
        'total_rows_raw': int(len(df)),
        'detected_columns': raw_columns,
        'mapped_aliases': mapped_aliases,
        'optional_columns_present': optional_present,
        'missing_values': missing_values,
        'duplicate_count': duplicate_count,
        'invalid_values': invalid_values,
        'dtype_issues': dtype_issues,
    }


def preprocess_dataframe(df: pd.DataFrame) -> tuple[pd.DataFrame, dict]:
    """
    Clean and enrich the dataset using Pandas and NumPy without silently discarding data.
    Computes actual time-interval durations (interval_hours) and energy_kwh = power_kw * interval_hours.
    """
    working, mapped_aliases = _apply_column_aliases(df)
    actions = []
    initial_rows = int(len(working))

    if mapped_aliases:
        actions.append(
            'Mapped column aliases: ' + ', '.join(f"{k} -> {v}" for k, v in mapped_aliases.items())
        )

    # 1. Convert timestamps
    working['timestamp'] = pd.to_datetime(working['timestamp'], errors='coerce')
    unparseable_ts = int(working['timestamp'].isna().sum())
    if unparseable_ts > 0:
        working = working.dropna(subset=['timestamp'])
        actions.append(f"Dropped {unparseable_ts} row(s) with unparseable timestamps.")

    # 2. Convert numeric columns
    working['power_kw'] = pd.to_numeric(working['power_kw'], errors='coerce')
    for col in OPTIONAL_NUMERIC_COLUMNS:
        if col in working.columns:
            working[col] = pd.to_numeric(working[col], errors='coerce')

    # 3. Remove exact duplicates
    dup_count = int(working.duplicated().sum())
    if dup_count > 0:
        working = working.drop_duplicates()
        actions.append(f"Removed {dup_count} exact duplicate row(s).")

    # 4. Sort chronologically
    sort_cols = ['equipment', 'timestamp'] if 'equipment' in working.columns else ['timestamp']
    working = working.sort_values(sort_cols).reset_index(drop=True)

    # 5. Flag negative power_kw as NaN for transparent interpolation
    if (working['power_kw'] < 0).any():
        neg_cnt = int((working['power_kw'] < 0).sum())
        working.loc[working['power_kw'] < 0, 'power_kw'] = np.nan
        actions.append(f"Flagged {neg_cnt} negative power_kw value(s) as missing for interpolation.")

    # 6. Handle missing values in power_kw transparently
    missing_power_before = int(working['power_kw'].isna().sum())
    if missing_power_before > 0:
        working['power_kw'] = working['power_kw'].interpolate(method='linear', limit_direction='both')
        remaining_na = int(working['power_kw'].isna().sum())
        if remaining_na > 0:
            working = working.dropna(subset=['power_kw'])
        actions.append(f"Interpolated {missing_power_before - remaining_na} missing power_kw value(s).")

    for col in OPTIONAL_NUMERIC_COLUMNS:
        if col in working.columns:
            if col in ('electricity_price', 'occupancy') and (working[col] < 0).any():
                neg_c = int((working[col] < 0).sum())
                working.loc[working[col] < 0, col] = np.nan
                actions.append(f"Flagged {neg_c} negative {col} value(s) for median imputation.")
            na_count = int(working[col].isna().sum())
            if na_count > 0:
                median_val = working[col].median()
                fill_val = float(median_val) if pd.notna(median_val) else 0.0
                working[col] = working[col].fillna(fill_val)
                actions.append(f"Filled {na_count} missing {col} value(s) with median ({round(fill_val, 4)}).")

    if 'equipment' in working.columns:
        na_eq = int(working['equipment'].isna().sum())
        if na_eq > 0:
            working['equipment'] = working['equipment'].fillna('Unassigned')
            actions.append(f"Labeled {na_eq} missing equipment entries as 'Unassigned'.")
        working['equipment'] = working['equipment'].astype(str).str.strip()

    if working.empty:
        raise ValueError('No valid records remain after preprocessing.')

    # 7. Calculate actual time interval (in hours) per equipment series (or globally)
    if 'equipment' in working.columns:
        diffs = working.groupby('equipment')['timestamp'].diff().dt.total_seconds() / 3600.0
        positive_diffs = diffs[diffs > 0]
        default_interval = float(positive_diffs.median()) if not positive_diffs.empty else 1.0
        group_medians = (
            diffs.where(diffs > 0)
            .groupby(working['equipment'])
            .transform('median')
            .fillna(default_interval)
        )
        working['interval_hours'] = diffs.where(diffs > 0, group_medians)
    else:
        diffs = working['timestamp'].diff().dt.total_seconds() / 3600.0
        positive_diffs = diffs[diffs > 0]
        default_interval = float(positive_diffs.median()) if not positive_diffs.empty else 1.0
        working['interval_hours'] = diffs.where(diffs > 0, default_interval)

    working['energy_kwh'] = working['power_kw'] * working['interval_hours']
    actions.append(
        f"Computed energy_kwh = power_kw × interval_hours (median interval: {round(default_interval, 4)} hr)."
    )

    if 'electricity_price' in working.columns:
        working['cost'] = working['energy_kwh'] * working['electricity_price']
        actions.append('Computed interval cost = energy_kwh × electricity_price.')

    # 8. Extract time-based features for ML
    working['date'] = working['timestamp'].dt.strftime('%Y-%m-%d')
    working['hour'] = working['timestamp'].dt.hour
    working['day'] = working['timestamp'].dt.day
    working['month'] = working['timestamp'].dt.month
    working['day_of_week'] = working['timestamp'].dt.dayofweek
    working['is_weekend'] = working['day_of_week'].isin([5, 6]).astype(int)
    actions.append('Extracted time features: hour, day, month, day_of_week, is_weekend.')

    # Re-sort chronologically by timestamp for downstream analysis
    working = working.sort_values('timestamp').reset_index(drop=True)

    summary = {
        'initial_rows': initial_rows,
        'final_rows': int(len(working)),
        'rows_removed': initial_rows - int(len(working)),
        'median_interval_hours': round(default_interval, 4),
        'extracted_features': ['hour', 'day', 'month', 'day_of_week', 'is_weekend'],
        'date_range': {
            'start': working['timestamp'].min().isoformat(),
            'end': working['timestamp'].max().isoformat(),
        },
        'actions': actions,
    }
    return working, summary


def compute_energy_analytics(df: pd.DataFrame, preview_data: dict | None = None) -> dict:
    """
    Compute actual energy consumption (kWh), power statistics (kW), electricity cost,
    daily/hourly consumption, peak periods, and equipment breakdown from the uploaded dataset.
    """
    power = df['power_kw'].to_numpy(dtype=float)
    energy = df['energy_kwh'].to_numpy(dtype=float)

    total_energy_kwh = float(np.sum(energy))
    avg_power_kw = float(np.mean(power))
    max_power_kw = float(np.max(power))
    min_power_kw = float(np.min(power))
    std_power_kw = float(np.std(power))

    has_cost = 'cost' in df.columns
    total_cost = round(float(np.sum(df['cost'].to_numpy(dtype=float))), 2) if has_cost else None

    # Facility-level aggregated power per timestamp (sums equipment sharing the same timestamp)
    agg_dict = {'power_kw': 'sum', 'energy_kwh': 'sum'}
    if has_cost:
        agg_dict['cost'] = 'sum'
    facility_ts = df.groupby('timestamp', as_index=False).agg(agg_dict).sort_values('timestamp')
    facility_peak_power_kw = round(float(facility_ts['power_kw'].max()), 2)
    facility_avg_power_kw = round(float(facility_ts['power_kw'].mean()), 2)
    facility_min_power_kw = round(float(facility_ts['power_kw'].min()), 2)

    # Top 5 peak facility demand periods
    top_peaks = facility_ts.nlargest(5, 'power_kw')
    peak_periods = [
        {
            'timestamp': row['timestamp'].strftime('%Y-%m-%d %H:%M'),
            'power_kw': round(float(row['power_kw']), 2),
            'energy_kwh': round(float(row['energy_kwh']), 2),
            'hour': int(row['timestamp'].hour),
            'cost': round(float(row['cost']), 2) if has_cost else None,
        }
        for _, row in top_peaks.iterrows()
    ]

    # Daily consumption
    daily_agg = {
        'energy_kwh': ('energy_kwh', 'sum'),
        'avg_power_kw': ('power_kw', 'mean'),
        'max_power_kw': ('power_kw', 'max'),
    }
    if has_cost:
        daily_agg['cost'] = ('cost', 'sum')
    daily_grp = df.groupby('date', as_index=False).agg(**daily_agg).sort_values('date')

    # Also compute daily facility peak (max of timestamp-summed power per day)
    facility_ts['date'] = facility_ts['timestamp'].dt.strftime('%Y-%m-%d')
    daily_facility_peak = (
        facility_ts.groupby('date', as_index=False)['power_kw']
        .max()
        .rename(columns={'power_kw': 'facility_peak_kw'})
    )
    daily_grp = daily_grp.merge(daily_facility_peak, on='date', how='left')

    daily_consumption = [
        {
            'date': str(row['date']),
            'energy_kwh': round(float(row['energy_kwh']), 2),
            'avg_power_kw': round(float(row['avg_power_kw']), 2),
            'peak_power_kw': round(float(row['facility_peak_kw']), 2),
            'cost': round(float(row['cost']), 2) if has_cost else None,
        }
        for _, row in daily_grp.iterrows()
    ]

    # Hourly profile (00:00 - 23:00)
    hourly_agg = {
        'total_kwh': ('energy_kwh', 'sum'),
        'avg_kw': ('power_kw', 'mean'),
        'max_kw': ('power_kw', 'max'),
        'min_kw': ('power_kw', 'min'),
        'count': ('power_kw', 'count'),
    }
    if has_cost:
        hourly_agg['cost'] = ('cost', 'sum')
    hourly_grp = df.groupby('hour', as_index=False).agg(**hourly_agg).sort_values('hour')

    # Facility-level hourly average & peak (summed across equipment per timestamp, then averaged by hour)
    facility_ts['hour'] = facility_ts['timestamp'].dt.hour
    facility_hourly = (
        facility_ts.groupby('hour', as_index=False)['power_kw']
        .agg(facility_avg_kw='mean', facility_peak_kw='max')
    )
    hourly_grp = hourly_grp.merge(facility_hourly, on='hour', how='left')

    hourly_profile = [
        {
            'hour': f"{int(row['hour']):02d}:00",
            'total_kwh': round(float(row['total_kwh']), 2),
            'avg_kw': round(float(row['avg_kw']), 2),
            'max_kw': round(float(row['max_kw']), 2),
            'facility_avg_kw': round(float(row['facility_avg_kw']), 2),
            'facility_peak_kw': round(float(row['facility_peak_kw']), 2),
            'cost': round(float(row['cost']), 2) if has_cost else None,
            'count': int(row['count']),
        }
        for _, row in hourly_grp.iterrows()
    ]

    # Consumption trends (facility-level timestamp series, downsampled to max 90 points)
    trend_df = facility_ts.copy()
    if len(trend_df) > 90:
        step = max(1, len(trend_df) // 90)
        trend_df = trend_df.iloc[::step]

    consumption_trends = [
        {
            'timestamp': row['timestamp'].strftime('%m-%d %H:%M'),
            'power_kw': round(float(row['power_kw']), 2),
            'energy_kwh': round(float(row['energy_kwh']), 2),
            'cost': round(float(row['cost']), 2) if has_cost else None,
        }
        for _, row in trend_df.iterrows()
    ]

    # Equipment-level breakdown
    equipment_breakdown = []
    if 'equipment' in df.columns:
        eq_agg = {
            'total_kwh': ('energy_kwh', 'sum'),
            'avg_kw': ('power_kw', 'mean'),
            'max_kw': ('power_kw', 'max'),
            'records': ('power_kw', 'count'),
        }
        if has_cost:
            eq_agg['total_cost'] = ('cost', 'sum')
        eq_grp = (
            df.groupby('equipment', as_index=False)
            .agg(**eq_agg)
            .sort_values('total_kwh', ascending=False)
        )
        for _, row in eq_grp.iterrows():
            eq_kwh = float(row['total_kwh'])
            share = (eq_kwh / total_energy_kwh * 100.0) if total_energy_kwh > 0 else 0.0
            equipment_breakdown.append({
                'equipment': str(row['equipment']),
                'total_kwh': round(eq_kwh, 2),
                'avg_kw': round(float(row['avg_kw']), 2),
                'max_kw': round(float(row['max_kw']), 2),
                'total_cost': round(float(row['total_cost']), 2) if has_cost else None,
                'records': int(row['records']),
                'share_pct': round(share, 1),
            })

    return {
        'data_source': 'measured_calculated',
        'total_energy_kwh': round(total_energy_kwh, 2),
        'avg_power_kw': round(avg_power_kw, 2),
        'max_power_kw': round(max_power_kw, 2),
        'min_power_kw': round(min_power_kw, 2),
        'std_power_kw': round(std_power_kw, 2),
        'facility_peak_power_kw': facility_peak_power_kw,
        'facility_avg_power_kw': facility_avg_power_kw,
        'facility_min_power_kw': facility_min_power_kw,
        'estimated_total_cost': total_cost,
        'peak_periods': peak_periods,
        'daily_consumption': daily_consumption,
        'hourly_profile': hourly_profile,
        'consumption_trends': consumption_trends,
        'equipment_breakdown': equipment_breakdown,
        'preview_data': preview_data or {'columns': [], 'rows': [], 'total_rows': int(len(df)), 'showing_rows': 0},
    }


def prepare_ml_metadata(df: pd.DataFrame) -> dict:
    """
    Prepare dataset metadata for ML forecasting, anomaly detection, and cost estimation.
    Explicitly indicates that model training is required (no fabricated predictions).
    """
    row_count = int(len(df))
    split_idx = int(row_count * 0.8)
    train_rows = split_idx
    test_rows = row_count - split_idx

    feature_columns = ['hour', 'day', 'month', 'day_of_week', 'is_weekend']
    for col in OPTIONAL_NUMERIC_COLUMNS:
        if col in df.columns:
            feature_columns.append(col)

    has_price = 'electricity_price' in df.columns
    sufficient_rows = row_count >= 20

    split_timestamp = (
        df.iloc[split_idx]['timestamp'].isoformat()
        if 0 < split_idx < row_count
        else None
    )

    return {
        'model_status': 'training_required',
        'models_trained': False,
        'message': (
            'Measured & calculated values are ready. ML forecasting, anomaly detection, '
            'and optimization estimates have NOT been run yet — model training is required.'
        ),
        'target_column': 'power_kw',
        'feature_columns': feature_columns,
        'chronological_split': {
            'train_ratio': 0.8,
            'test_ratio': 0.2,
            'train_rows': train_rows,
            'test_rows': test_rows,
            'split_timestamp': split_timestamp,
        },
        'readiness': {
            'demand_forecasting': {
                'ready': sufficient_rows,
                'reason': 'Ready for Linear Regression, Random Forest, and XGBoost.'
                if sufficient_rows
                else 'At least 20 records are recommended for chronological train/test splitting.',
            },
            'anomaly_detection': {
                'ready': sufficient_rows,
                'reason': 'Ready for Isolation Forest anomaly detection.'
                if sufficient_rows
                else 'At least 20 records are recommended for anomaly detection.',
            },
            'cost_estimation': {
                'ready': sufficient_rows and has_price,
                'reason': 'Ready for tariff-based cost estimation.'
                if (sufficient_rows and has_price)
                else 'Requires electricity_price column and at least 20 records.',
            },
        },
        'next_actions': [
            'Review measured daily, hourly, and equipment-wise consumption in Energy Analytics.',
            'Train forecasting and anomaly detection models in Phase 4 before generating predictions.',
        ],
    }


def save_processed_dataset(df: pd.DataFrame, output_dir: Path, stem: str) -> str:
    """Save the preprocessed DataFrame to disk for downstream ML training."""
    output_dir.mkdir(parents=True, exist_ok=True)
    output_path = output_dir / f"{stem}_processed.csv"
    df.to_csv(output_path, index=False)
    return str(output_path)
