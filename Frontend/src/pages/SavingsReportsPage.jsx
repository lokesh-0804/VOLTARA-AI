import React from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import { FileSpreadsheet } from 'lucide-react';
import StatusBadge from '../components/common/StatusBadge';
import { SAVINGS_BY_SECTOR } from '../data/mockData';

export default function SavingsReportsPage() {
  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Savings & Executive Reports</h1>
          <p className="page-subtitle">
            Baseline vs. VOLTARA AI optimized energy expenditure across all 5 facility sectors.
          </p>
        </div>
      </div>

      <div className="card" style={{ marginBottom: 22 }}>
        <div className="card-header">
          <h2 className="card-title">
            <FileSpreadsheet size={16} color="#38bdf8" />
            Monthly Cost Comparison by Sector ($)
          </h2>
        </div>
        <div style={{ width: '100%', height: 320 }}>
          <ResponsiveContainer>
            <BarChart data={SAVINGS_BY_SECTOR}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1c2c4a" />
              <XAxis dataKey="sector" stroke="#94a3b8" fontSize={12} />
              <YAxis stroke="#94a3b8" fontSize={12} unit=" $" />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#0f1a2e',
                  border: '1px solid #29406b',
                  borderRadius: '8px',
                }}
              />
              <Legend />
              <Bar dataKey="baselineCost" name="Baseline Cost ($)" fill="#475569" radius={[4, 4, 0, 0]} />
              <Bar dataKey="optimizedCost" name="VOLTARA Optimized ($)" fill="#10b981" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="card">
        <div className="table-wrapper">
          <table className="data-table">
            <thead>
              <tr>
                <th>Sector</th>
                <th>Baseline Cost</th>
                <th>Optimized Cost</th>
                <th>Net Savings</th>
                <th>Reduction</th>
              </tr>
            </thead>
            <tbody>
              {SAVINGS_BY_SECTOR.map((row) => (
                <tr key={row.sector}>
                  <td><strong>{row.sector}</strong></td>
                  <td className="mono">${row.baselineCost.toLocaleString()}</td>
                  <td className="mono">${row.optimizedCost.toLocaleString()}</td>
                  <td className="mono" style={{ color: '#10b981' }}>
                    ${(row.baselineCost - row.optimizedCost).toLocaleString()}
                  </td>
                  <td>
                    <StatusBadge variant="success" label={`${row.savingsPct}%`} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
