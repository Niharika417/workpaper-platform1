import React, { useState, useCallback, useMemo } from 'react';
import { Table, Input, InputNumber, Button, Typography, Space, Tag, Tooltip } from 'antd';
import { PlusOutlined, DeleteOutlined, TableOutlined, DownOutlined, UpOutlined } from '@ant-design/icons';
import type { ColumnType } from 'antd/es/table';
import type { ParsedNode, ColumnDef } from '../../types';
import { useWorkpaperStore } from '../../store/stateCollector';

const { Text } = Typography;

interface Props {
  node: ParsedNode;
}

type RowData = Record<string, any> & { key: string };

// ============================================================
// Editable cell — inline Input or InputNumber
// ============================================================
interface EditableCellProps {
  value: any;
  dataType: string;
  onChange: (val: any) => void;
}

const EditableCell: React.FC<EditableCellProps> = ({ value, dataType, onChange }) => {
  if (dataType === 'float') {
    return (
      <InputNumber
        value={value === '' ? undefined : Number(value)}
        onChange={(val: number | null) => onChange(val ?? 0)}
        style={{ width: '100%', fontSize: 13 }}
        formatter={(v: number | string | undefined) =>
          v !== undefined && v !== ''
            ? `$ ${Number(v).toLocaleString('en-AU', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
            : ''
        }
        parser={(v: string | undefined) => (v ? parseFloat(v.replace(/\$\s?|(,*)/g, '')) : 0) as any}
        variant="borderless"
        size="small"
        controls={false}
      />
    );
  }
  return (
    <Input
      value={value}
      onChange={(e: React.ChangeEvent<HTMLInputElement>) => onChange(e.target.value)}
      variant="borderless"
      size="small"
      style={{ fontSize: 13, padding: '0 4px' }}
    />
  );
};

// ============================================================
// EditableTable — matches the screenshot exactly
// ============================================================
const EditableTable: React.FC<Props> = ({ node }) => {
  const setTableValue = useWorkpaperStore((s) => s.setTableValue);

  const initialRows: RowData[] = useMemo(() => {
    const raw = Array.isArray(node.value) ? node.value : [];
    return raw.map((r: any, i: number) => ({ ...r, key: r.key || `row_${i}` }));
  }, [node.value]);

  const [rows, setRows] = useState<RowData[]>(initialRows);
  const [collapsed, setCollapsed] = useState(false);

  // Derive column definitions
  const colDefs: ColumnDef[] = useMemo(() => {
    if (node.columns && node.columns.length > 0) return node.columns;
    if (rows.length > 0) {
      return Object.keys(rows[0])
        .filter((k) => k !== 'key')
        .map((k) => ({
          key: k,
          title: k.charAt(0).toUpperCase() + k.slice(1).replace(/_/g, ' '),
          dataType: typeof rows[0][k] === 'number' ? ('float' as const) : ('string' as const),
        }));
    }
    return [];
  }, [node.columns, rows]);

  const updateRow = useCallback(
    (rowKey: string, colKey: string, val: any) => {
      setRows((prev) => {
        const next = prev.map((r) => (r.key === rowKey ? { ...r, [colKey]: val } : r));
        setTableValue(node.id, next);
        return next;
      });
    },
    [node.id, setTableValue]
  );

  const addRow = useCallback(() => {
    const emptyRow: RowData = { key: `row_${Date.now()}` };
    colDefs.forEach((c) => { emptyRow[c.key] = c.dataType === 'float' ? 0 : ''; });
    setRows((prev) => {
      const next = [...prev, emptyRow];
      setTableValue(node.id, next);
      return next;
    });
  }, [colDefs, node.id, setTableValue]);

  const removeRow = useCallback(
    (rowKey: string) => {
      setRows((prev) => {
        const next = prev.filter((r) => r.key !== rowKey);
        setTableValue(node.id, next);
        return next;
      });
    },
    [node.id, setTableValue]
  );

  // Column totals for float columns
  const totals = useMemo(() => {
    const t: Record<string, number> = {};
    colDefs.forEach((c) => {
      if (c.dataType === 'float') {
        t[c.key] = rows.reduce((sum: number, r: RowData) => sum + (Number(r[c.key]) || 0), 0);
      }
    });
    return t;
  }, [rows, colDefs]);

  // Ant Design column definitions
  const antColumns: ColumnType<RowData>[] = [
    ...colDefs.map((col) => ({
      title: (
        <span style={{ fontSize: 12, fontWeight: 600, color: '#8c8c8c', textTransform: 'uppercase' as const, letterSpacing: '0.04em' }}>
          {col.title}
        </span>
      ),
      dataIndex: col.key,
      key: col.key,
      width: col.width,
      align: (col.align || (col.dataType === 'float' ? 'right' : 'left')) as any,
      render: (val: any, record: RowData) => (
        <EditableCell value={val} dataType={col.dataType} onChange={(newVal) => updateRow(record.key, col.key, newVal)} />
      ),
      onCell: () => ({ style: { padding: '4px 8px', borderRight: '1px solid #f0f0f0' } }),
    })),
    {
      title: '',
      key: 'action',
      width: 44,
      render: (_: any, record: RowData) => (
        <Tooltip title="Remove row">
          <Button type="text" icon={<DeleteOutlined />} size="small" danger onClick={() => removeRow(record.key)} style={{ opacity: 0.5 }} />
        </Tooltip>
      ),
    },
  ];

  // Summary (Total) row
  const renderSummary = () => (
    <Table.Summary fixed>
      <Table.Summary.Row style={{ background: '#fafafa' }}>
        {colDefs.map((col, idx) => (
          <Table.Summary.Cell key={`sum_${col.key}`} index={idx} align={(col.align || (col.dataType === 'float' ? 'right' : 'left')) as any}>
            {idx === 0 ? (
              <Text strong style={{ fontSize: 13 }}>Total</Text>
            ) : col.dataType === 'float' ? (
              <Text strong style={{ fontSize: 13 }}>
                ${(totals[col.key] ?? 0).toLocaleString('en-AU', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </Text>
            ) : null}
          </Table.Summary.Cell>
        ))}
        <Table.Summary.Cell key="sum_action" index={colDefs.length} />
      </Table.Summary.Row>
    </Table.Summary>
  );

  return (
    <div style={{ border: '1px solid #e8e8e8', borderRadius: 8, overflow: 'hidden', marginBottom: 16, background: '#fff' }}>
      {/* Header — matches screenshot */}
      <div
        style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 16px', borderBottom: collapsed ? 'none' : '1px solid #f0f0f0', background: '#fff', cursor: 'pointer', userSelect: 'none' }}
        onClick={() => setCollapsed((v) => !v)}
      >
        <Space size={8}>
          <TableOutlined style={{ color: '#4569d4', fontSize: 16 }} />
          <span style={{ fontWeight: 600, fontSize: 14, color: '#1a1a2e' }}>{node.label}</span>
        </Space>
        <Space size={8}>
          <Tag style={{ borderRadius: 4, fontSize: 12, padding: '0 8px', border: '1px solid #d9d9d9', background: '#fff', color: '#595959', fontWeight: 400 }}>
            table
          </Tag>
          {collapsed ? <DownOutlined style={{ fontSize: 12, color: '#8c8c8c' }} /> : <UpOutlined style={{ fontSize: 12, color: '#8c8c8c' }} />}
        </Space>
      </div>

      {!collapsed && (
        <>
          <Table<RowData>
            dataSource={rows}
            columns={antColumns}
            pagination={false}
            size="small"
            rowKey="key"
            summary={renderSummary}
            style={{ fontSize: 13 }}
            rowClassName={() => 'workpaper-row'}
            onHeaderRow={() => ({ style: { background: '#f5f5f5' } })}
          />
          <div style={{ padding: '8px 16px', borderTop: '1px dashed #e8e8e8' }}>
            <Button
              type="dashed"
              icon={<PlusOutlined />}
              size="small"
              onClick={addRow}
              style={{ fontSize: 12, color: '#8c8c8c', borderColor: '#d9d9d9' }}
            >
              Add Row
            </Button>
          </div>
        </>
      )}
    </div>
  );
};

export default EditableTable;
