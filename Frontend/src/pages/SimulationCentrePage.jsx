import React, { useState } from 'react';
import { Cpu, Lock } from 'lucide-react';
import StatusBadge from '../components/common/StatusBadge';
import { SIMULATED_EQUIPMENT } from '../data/mockData';

export default function SimulationCentrePage() {
  const [equipment, setEquipment] = useState(SIMULATED_EQUIPMENT);

  const cycleStatus = (id) => {
    setEquipment((prev) =>
      prev.map((item) => {
        if (item.id !== id || item.critical) return item;
        const nextStatus =
          item.status === 'on' ? 'eco' : item.status === 'eco' ? 'off' : 'on';
        return { ...item, status: nextStatus };
      })
    );
  };

  const activeLoad = equipment.reduce((sum, item) => {
    if (item.status === 'on') return sum + item.rated_kw;
    if (item.status === 'eco') return sum + item.rated_kw * 0.65;
    return sum;
  }, 0);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Virtual Equipment Simulation Centre</h1>
          <p className="page-subtitle">
            Test autonomous load-control decisions safely in a virtual equipment sandbox.
          </p>
        </div>
        <StatusBadge
          variant="info"
          icon={<Cpu size={13} />}
          label={`Simulated Load: ${activeLoad.toFixed(1)} kW`}
        />
      </div>

      <div className="card">
        <div className="table-wrapper">
          <table className="data-table">
            <thead>
              <tr>
                <th>Equipment</th>
                <th>Environment</th>
                <th>Category</th>
                <th>Rated Power</th>
                <th>Safety</th>
                <th>State</th>
                <th>Control</th>
              </tr>
            </thead>
            <tbody>
              {equipment.map((item) => (
                <tr key={item.id}>
                  <td><strong>{item.name}</strong></td>
                  <td style={{ color: '#94a3b8' }}>{item.environment}</td>
                  <td>{item.category}</td>
                  <td className="mono">{item.rated_kw} kW</td>
                  <td>
                    {item.critical ? (
                      <StatusBadge variant="danger" icon={<Lock size={11} />} label="Critical" />
                    ) : (
                      <StatusBadge variant="neutral" label="Flexible" />
                    )}
                  </td>
                  <td>
                    <StatusBadge
                      variant={
                        item.status === 'on'
                          ? 'success'
                          : item.status === 'eco'
                          ? 'info'
                          : 'warning'
                      }
                      label={item.status.toUpperCase()}
                    />
                  </td>
                  <td>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      disabled={item.critical}
                      onClick={() => cycleStatus(item.id)}
                      title={item.critical ? 'Critical equipment cannot be switched off' : 'Cycle simulated state'}
                    >
                      {item.critical ? 'Protected' : 'Cycle Mode'}
                    </button>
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
