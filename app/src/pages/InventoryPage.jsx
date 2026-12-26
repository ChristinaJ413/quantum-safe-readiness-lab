import React, { useState, useMemo, useRef } from 'react';
import {
  DataTable,
  Table,
  TableHead,
  TableRow,
  TableHeader,
  TableBody,
  TableCell,
  TableExpandHeader,
  TableExpandRow,
  TableExpandedRow,
  TableContainer,
  TableToolbar,
  TableToolbarContent,
  TableToolbarSearch,
  Tag,
  Button
} from '@carbon/react';
import {
  Code,
  Security,
  WarningFilled,
  CheckmarkFilled,
  Time,
  ArrowsVertical,
  Catalog,
  ArrowRight
} from '@carbon/icons-react';
import NavigationControls from '../components/NavigationControls';
import { getCBOMFindings, getMigrationPlan } from '../data';

const TABLE_HEADERS = [
  { key: 'priorityScore', header: 'Priority' },
  { key: 'fileLocation', header: 'File : Line' },
  { key: 'algorithmDisplay', header: 'Algorithm & Parameters' },
  { key: 'usage', header: 'Used For' },
  { key: 'quantumRisk', header: 'Quantum Risk' },
  { key: 'replacement', header: 'Recommended Replacement' }
];

function getRiskTagColor(risk) {
  switch ((risk || '').toLowerCase()) {
    case 'critical':
      return 'red';
    case 'high':
      return 'magenta';
    case 'medium':
      return 'purple';
    case 'low':
      return 'green';
    default:
      return 'cool-gray';
  }
}

export default function InventoryPage() {
  const rawFindings = getCBOMFindings();
  const plan = getMigrationPlan();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedRiskFilter, setSelectedRiskFilter] = useState('ALL');
  const [highlightedFindingId, setHighlightedFindingId] = useState(null);

  const tableRef = useRef(null);

  // Compute summary metric counts
  const riskCounts = useMemo(() => {
    const counts = { critical: 0, high: 0, medium: 0, low: 0, total: rawFindings.length };
    rawFindings.forEach((f) => {
      const r = (f.quantumRisk || '').toLowerCase();
      if (counts[r] !== undefined) {
        counts[r] += 1;
      }
    });
    return counts;
  }, [rawFindings]);

  // Transform findings into DataTable row format
  const rows = useMemo(() => {
    return rawFindings.map((f) => ({
      id: f.id,
      priorityScore: f.priorityScore,
      fileLocation: `${f.filePath}:${f.lineNumber}`,
      filePath: f.filePath,
      lineNumber: f.lineNumber,
      algorithmDisplay: f.parameter ? `${f.algorithm} (${f.parameter})` : f.algorithm,
      algorithm: f.algorithm,
      parameter: f.parameter,
      primitive: f.primitive,
      usage: f.usage,
      quantumRisk: f.quantumRisk,
      replacement: f.replacement,
      reason: f.reason,
      snippet: f.snippet,
      dataLifetimeYears: f.dataLifetimeYears,
      businessImpact: f.businessImpact,
      ruleId: f.ruleId
    }));
  }, [rawFindings]);

  // Lookup by id from the full list (DataTable's rows can lag one render behind filteredRows)
  const rowsById = useMemo(() => Object.fromEntries(rows.map((r) => [r.id, r])), [rows]);

  // Filter rows by search and risk filter
  const filteredRows = useMemo(() => {
    return rows.filter((row) => {
      const matchesRisk =
        selectedRiskFilter === 'ALL' ||
        row.quantumRisk.toUpperCase() === selectedRiskFilter;

      const q = searchQuery.toLowerCase();
      const matchesSearch =
        row.id.toLowerCase().includes(q) ||
        row.fileLocation.toLowerCase().includes(q) ||
        row.algorithmDisplay.toLowerCase().includes(q) ||
        row.usage.toLowerCase().includes(q) ||
        row.replacement.toLowerCase().includes(q) ||
        row.reason.toLowerCase().includes(q);

      return matchesRisk && matchesSearch;
    });
  }, [rows, searchQuery, selectedRiskFilter]);

  // Handle clicking a finding ID from the migration plan cards
  const scrollToFinding = (findingId) => {
    setHighlightedFindingId(findingId);
    setSelectedRiskFilter('ALL');
    setSearchQuery('');

    // Smooth scroll to table (instant if the user prefers reduced motion)
    const scrollBehavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
    setTimeout(() => {
      const element = document.getElementById(`finding-row-${findingId}`);
      if (element) {
        element.scrollIntoView({ behavior: scrollBehavior, block: 'center' });
      } else if (tableRef.current) {
        tableRef.current.scrollIntoView({ behavior: scrollBehavior, block: 'start' });
      }
    }, 100);

    // Remove temporary highlight after 3.5 seconds
    setTimeout(() => {
      setHighlightedFindingId(null);
    }, 3500);
  };

  return (
    <div className="lab-page-container">
      {/* Page Header */}
      <div style={{ marginBottom: '1.75rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
          <Tag type="purple" size="md">Stop 4 of 5</Tag>
          <Tag type="cool-gray" size="md">CycloneDX 1.6 CBOM</Tag>
        </div>

        <h1 style={{ fontSize: '2.25rem', fontWeight: 600, color: '#161616', letterSpacing: '-0.02em', margin: '0 0 0.5rem 0' }}>
          Crypto Inventory: Discovered Assets & CBOM
        </h1>
        <p style={{ color: '#161616', fontSize: '1.1rem', fontWeight: 500, margin: '0 0 0.5rem 0' }}>
          A Python scanner checked a sample payments app for cryptography. Here's what it found.
        </p>
        <p style={{ color: '#525252', fontSize: '0.95rem', margin: 0, maxWidth: '1050px', lineHeight: 1.5 }}>
          The results are saved as a Cryptography Bill of Materials (CBOM), a standard format for listing where cryptography is used. This scanner is a small teaching tool, not an enterprise product.
        </p>
      </div>

      {/* Summary Metrics Row */}
      <div className="inventory-metrics-grid">
        <div className="lab-card inv-metric-box total">
          <span className="inv-metric-label">Total Assets</span>
          <span className="inv-metric-val">{riskCounts.total}</span>
          <span className="inv-metric-sub">Discovered in codebase</span>
        </div>

        <div className="lab-card inv-metric-box critical">
          <span className="inv-metric-label">Critical Risk</span>
          <span className="inv-metric-val red">{riskCounts.critical}</span>
          <span className="inv-metric-sub">Immediate action required</span>
        </div>

        <div className="lab-card inv-metric-box high">
          <span className="inv-metric-label">High Risk</span>
          <span className="inv-metric-val magenta">{riskCounts.high}</span>
          <span className="inv-metric-sub">Broken by Shor's / classical</span>
        </div>

        <div className="lab-card inv-metric-box medium">
          <span className="inv-metric-label">Medium Risk</span>
          <span className="inv-metric-val purple">{riskCounts.medium}</span>
          <span className="inv-metric-sub">Weakened under Grover</span>
        </div>

        <div className="lab-card inv-metric-box low">
          <span className="inv-metric-label">Quantum-Safe</span>
          <span className="inv-metric-val green">{riskCounts.low}</span>
          <span className="inv-metric-sub">AES-256 / SHA-256 baseline</span>
        </div>
      </div>

      {/* Carbon DataTable Section */}
      <div className="lab-card inventory-table-card" ref={tableRef}>
        <div className="table-header-row">
          <div>
            <h2 style={{ fontSize: '1.35rem', fontWeight: 600, margin: 0 }}>
              Prioritized Cryptographic Findings ({filteredRows.length})
            </h2>
            <p style={{ color: '#525252', fontSize: '0.9rem', marginTop: '0.25rem' }}>
              Sorted by risk priority score (Risk Weight × Data Lifetime × Business Impact). Click any row to expand details.
            </p>
          </div>

          {/* Risk Filter Buttons */}
          <div className="table-risk-filter-pills">
            {['ALL', 'CRITICAL', 'HIGH', 'MEDIUM', 'LOW'].map((filterVal) => (
              <button
                key={filterVal}
                type="button"
                className={`table-filter-pill ${selectedRiskFilter === filterVal ? 'active' : ''}`}
                onClick={() => setSelectedRiskFilter(filterVal)}
              >
                {filterVal}
              </button>
            ))}
          </div>
        </div>

        <TableContainer>
          <TableToolbar>
            <TableToolbarContent>
              <TableToolbarSearch
                placeholder="Search findings by algorithm, file, rule or replacement..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                persistent
              />
            </TableToolbarContent>
          </TableToolbar>

          <DataTable rows={filteredRows} headers={TABLE_HEADERS}>
            {({
              rows,
              headers,
              getHeaderProps,
              getRowProps,
              getTableProps,
              getExpandHeaderProps
            }) => (
              <Table {...getTableProps()} size="md" className="inventory-cbom-table">
                <TableHead>
                  <TableRow>
                    <TableExpandHeader {...getExpandHeaderProps()}>
                      <span className="cds--visually-hidden">Expand row</span>
                    </TableExpandHeader>
                    {headers.map((header) => {
                      const { key: headerKey, ...headerProps } = getHeaderProps({ header });
                      return (
                        <TableHeader key={headerKey} {...headerProps}>
                          {header.header}
                        </TableHeader>
                      );
                    })}
                  </TableRow>
                </TableHead>
                <TableBody>
                  {rows.map((row) => {
                    const originalData = rowsById[row.id] || {};
                    const isHighlighted = highlightedFindingId === row.id;
                    const { key: rowKey, ...rowProps } = getRowProps({ row });

                    return (
                      <React.Fragment key={row.id}>
                        <TableExpandRow
                          key={rowKey}
                          {...rowProps}
                          id={`finding-row-${row.id}`}
                          className={`cbom-row ${isHighlighted ? 'row-highlighted' : ''}`}
                        >
                          {row.cells.map((cell) => {
                            if (cell.info.header === 'priorityScore') {
                              return (
                                <TableCell key={cell.id}>
                                  <span className="priority-badge">
                                    {parseFloat(cell.value).toFixed(1)}
                                  </span>
                                </TableCell>
                              );
                            }

                            if (cell.info.header === 'fileLocation') {
                              return (
                                <TableCell key={cell.id}>
                                  <code className="file-location-code">{cell.value}</code>
                                </TableCell>
                              );
                            }

                            if (cell.info.header === 'quantumRisk') {
                              return (
                                <TableCell key={cell.id}>
                                  <Tag type={getRiskTagColor(cell.value)} size="sm">
                                    {String(cell.value).toUpperCase()}
                                  </Tag>
                                </TableCell>
                              );
                            }

                            if (cell.info.header === 'replacement') {
                              return (
                                <TableCell key={cell.id}>
                                  <span className="replacement-text">{cell.value}</span>
                                </TableCell>
                              );
                            }

                            return <TableCell key={cell.id}>{cell.value}</TableCell>;
                          })}
                        </TableExpandRow>

                        <TableExpandedRow
                          id={rowProps['aria-controls']}
                          colSpan={headers.length + 1}
                          className="cbom-expanded-row"
                        >
                          <div className="cbom-expanded-content">
                            <div className="expanded-top-bar">
                              <Tag type="blue" size="sm">ID: {originalData.id}</Tag>
                              <Tag type="cool-gray" size="sm">Rule: {originalData.ruleId}</Tag>
                              <Tag type="teal" size="sm">Secrecy Lifetime: {originalData.dataLifetimeYears} years</Tag>
                              <Tag type="magenta" size="sm">Business Impact: {originalData.businessImpact.toUpperCase()}</Tag>
                            </div>

                            <div className="expanded-details-grid">
                              <div>
                                <strong>Vulnerability Rationale:</strong>
                                <p className="expanded-reason">{originalData.reason}</p>
                              </div>

                              <div>
                                <strong>Recommended Quantum-Safe Migration:</strong>
                                <p className="expanded-replacement">{originalData.replacement}</p>
                              </div>
                            </div>

                            {originalData.snippet && (
                              <div className="expanded-snippet-box">
                                <span className="snippet-label">Matched Code Snippet (Line {originalData.lineNumber}):</span>
                                <pre className="snippet-code">{originalData.snippet}</pre>
                              </div>
                            )}
                          </div>
                        </TableExpandedRow>
                      </React.Fragment>
                    );
                  })}
                </TableBody>
              </Table>
            )}
          </DataTable>
        </TableContainer>

        {/* Small CBOM Footer Note */}
        <div className="cbom-format-footer">
          <Catalog size={16} />
          <span>Format: CycloneDX-style Cryptography Bill of Materials (CBOM).</span>
        </div>
      </div>

      {/* 4-Phase Migration Plan Section */}
      <div className="lab-card migration-plan-section">
        <div style={{ marginBottom: '1.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
            <Tag type="blue">Actionable Roadmap</Tag>
            <Tag type="teal">NSA 6 Immediate Actions Aligned</Tag>
          </div>
          <h2 style={{ fontSize: '1.6rem', fontWeight: 600, margin: '0 0 0.35rem 0' }}>
            Quantum-Safe Migration Plan
          </h2>
          <p style={{ color: '#525252', fontSize: '0.95rem', margin: 0 }}>
            Structured 4-phase transition blueprint mapping all discovered CBOM findings to timeline phases, accountable roles, and regulatory actions.
          </p>
        </div>

        {/* Stacked Phase Cards */}
        <div className="migration-phases-list">
          {plan.phases && plan.phases.map((phase) => (
            <div key={phase.phaseId} className={`phase-card phase-${phase.phaseNumber}`}>
              <div className="phase-card-header">
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
                  <span className="phase-badge-pill">Phase {phase.phaseNumber}</span>
                  <h3 className="phase-card-title">{phase.name}</h3>
                  <Tag type="blue" size="sm">{phase.timeframe}</Tag>
                </div>

                <div className="phase-owner-tag">
                  <strong>Owner: </strong>
                  <span>{phase.ownerRole}</span>
                </div>
              </div>

              {/* NSA Actions Alignment */}
              <div className="phase-nsa-bar">
                <strong>NSA Alignment: </strong>
                <span>
                  {phase.nsaActions.map((a) => `Action ${a.number}: ${a.title}`).join(' | ')}
                </span>
              </div>

              {/* Business Reason */}
              <p className="phase-business-reason">
                <strong>Business Value: </strong>
                {phase.businessReason}
              </p>

              {/* Covered Finding IDs (Clickable to scroll & highlight) */}
              <div className="phase-findings-bar">
                <span className="findings-bar-label">
                  Covered Assets ({phase.findingsCount}):
                </span>
                <div className="findings-pills-row">
                  {phase.findingIds.map((fId) => (
                    <button
                      key={fId}
                      type="button"
                      className="finding-link-pill"
                      onClick={() => scrollToFinding(fId)}
                      title={`Click to locate ${fId} in CBOM table above`}
                    >
                      {fId} ↗
                    </button>
                  ))}
                </div>
              </div>

              {/* Key Milestones */}
              <div className="phase-milestones-box">
                <span style={{ fontSize: '0.85rem', fontWeight: 600, color: '#161616', display: 'block', marginBottom: '0.35rem' }}>
                  Key Implementation Milestones:
                </span>
                <ul className="phase-milestones-list">
                  {phase.milestones.map((m, idx) => (
                    <li key={idx}>{m}</li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Bottom Navigation */}
      <NavigationControls
        backLabel="Back to Readiness Check"
        nextLabel="View Your Next Step"
      />
    </div>
  );
}
