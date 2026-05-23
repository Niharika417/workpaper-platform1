import React, { useState } from 'react';
import { Table, Tag, Space, Typography, Badge } from 'antd';
import { EditOutlined, DownOutlined, UpOutlined } from '@ant-design/icons';
import type { ParsedNode } from '../../types';

const { Text } = Typography;

interface JournalLine {
  account: string;
  debit: number;
  credit: number;
}

interface Props {
  node: ParsedNode;
}

const ManualJournalAccordion: React.FC<Props> = ({ node }) => {
  const [open, setOpen] = useState(true);
  const j = node.value || {};
  const lines: JournalLine[] = j.lines || [];
  const totalDebit = lines.reduce((s, l) => s + (l.debit || 0), 0);
  const totalCredit = lines.reduce((s, l) => s + (l.credit || 0), 0);
  const balanced = Math.abs(totalDebit - totalCredit) < 0.01;

  const fmtAmt = (v: number) =>
    v > 0 ? `$${v.toLocaleString('en-AU', { minimumFractionDigits: 2 })}` : '—';

  const columns = [
    {
      title: <span style={{ fontSize: 12, color: '#8c8c8c', textTransform: 'uppercase' as const, letterSpacing: '0.04em' }}>Account</span>,
      dataIndex: 'account',
      key: 'account',
      render: (v: string) => <Text style={{ fontSize: 13 }}>{v}</Text>,
    },
    {
      title: <span style={{ fontSize: 12, color: '#8c8c8c', textTransform: 'uppercase' as const, letterSpacing: '0.04em' }}>Debit ($)</span>,
      dataIndex: 'debit',
      key: 'debit',
      width: 130,
      align: 'right' as const,
      render: (v: number) => <Text style={{ fontSize: 13 }} strong={v > 0}>{fmtAmt(v)}</Text>,
    },
    {
      title: <span style={{ fontSize: 12, color: '#8c8c8c', textTransform: 'uppercase' as const, letterSpacing: '0.04em' }}>Credit ($)</span>,
      dataIndex: 'credit',
      key: 'credit',
      width: 130,
      align: 'right' as const,
      render: (v: number) => <Text style={{ fontSize: 13 }} strong={v > 0}>{fmtAmt(v)}</Text>,
    },
  ];

  const renderSummary = () => (
    <Table.Summary>
      <Table.Summary.Row style={{ background: '#fafafa' }}>
        <Table.Summary.Cell index={0}>
          <Text strong style={{ fontSize: 13 }}>Total</Text>
        </Table.Summary.Cell>
        <Table.Summary.Cell index={1} align="right">
          <Text strong style={{ fontSize: 13 }}>
            ${totalDebit.toLocaleString('en-AU', { minimumFractionDigits: 2 })}
          </Text>
        </Table.Summary.Cell>
        <Table.Summary.Cell index={2} align="right">
          <Text strong style={{ fontSize: 13 }}>
            ${totalCredit.toLocaleString('en-AU', { minimumFractionDigits: 2 })}
          </Text>
        </Table.Summary.Cell>
      </Table.Summary.Row>
    </Table.Summary>
  );

  return (
    <div style={{ border: '1px solid #e8e8e8', borderRadius: 8, overflow: 'hidden', marginBottom: 16, background: '#fff' }}>
      {/* Section header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 16px', borderBottom: '1px solid #f0f0f0' }}>
        <Space size={8}>
          <EditOutlined style={{ color: '#059669', fontSize: 16 }} />
          <span style={{ fontWeight: 600, fontSize: 14, color: '#1a1a2e' }}>{node.label}</span>
        </Space>
        <Tag style={{ borderRadius: 4, fontSize: 12, border: '1px solid #d9d9d9', background: '#fff', color: '#595959' }}>
          manualJournal
        </Tag>
      </div>

      {/* Accordion trigger */}
      <div
        style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px 16px', cursor: 'pointer', background: '#fafafa', borderBottom: open ? '1px solid #f0f0f0' : 'none', userSelect: 'none' }}
        onClick={() => setOpen((v) => !v)}
      >
        <Space size={8}>
          <Text style={{ fontSize: 13, fontWeight: 500 }}>{j.description || node.label}</Text>
          {j.reference && <Tag style={{ fontFamily: 'monospace', fontSize: 11 }}>{j.reference}</Tag>}
          {j.date && <Text style={{ fontSize: 12, color: '#8c8c8c' }}>{j.date}</Text>}
        </Space>
        <Space size={8}>
          <Badge
            status={balanced ? 'success' : 'warning'}
            text={<span style={{ fontSize: 12, color: balanced ? '#52c41a' : '#fa8c16' }}>{balanced ? 'Balanced' : 'Unbalanced'}</span>}
          />
          {open ? <UpOutlined style={{ fontSize: 11, color: '#8c8c8c' }} /> : <DownOutlined style={{ fontSize: 11, color: '#8c8c8c' }} />}
        </Space>
      </div>

      {open && (
        <Table
          dataSource={lines.map((l, i) => ({ ...l, key: i }))}
          columns={columns}
          pagination={false}
          size="small"
          summary={renderSummary}
          style={{ fontSize: 13 }}
        />
      )}
    </div>
  );
};

export default ManualJournalAccordion;
