import React, { useState } from 'react';
import { Form, InputNumber, Tag, Space } from 'antd';
import type { ParsedNode } from '../../types';
import { useWorkpaperStore } from '../../store/stateCollector';

interface Props {
  node: ParsedNode;
}

const FloatRenderer: React.FC<Props> = ({ node }) => {
  const setNodeValue = useWorkpaperStore((s) => s.setNodeValue);
  const [val, setVal] = useState<number>(typeof node.value === 'number' ? node.value : 0);

  const handleChange = (v: number | null) => {
    const next = v ?? 0;
    setVal(next);
    setNodeValue(node.id, next);
  };

  return (
    <Form.Item
      label={<span style={{ fontSize: 13, color: '#595959' }}>{node.label}</span>}
      style={{ marginBottom: 10 }}
    >
      <Space>
        <InputNumber
          value={val}
          onChange={handleChange}
          prefix="$"
          style={{ width: 220 }}
          formatter={(v: number | string | undefined) =>
            v !== undefined
              ? `${Number(v).toLocaleString('en-AU', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
              : ''
          }
          parser={(v: string | undefined) => (v ? parseFloat(v.replace(/,/g, '')) : 0) as any}
          controls={false}
        />
        {node.cellmap && (
          <Tag style={{ fontFamily: 'monospace', fontSize: 11, borderColor: '#d9d9d9', color: '#8c8c8c' }}>
            {node.cellmap}
          </Tag>
        )}
      </Space>
    </Form.Item>
  );
};

export default FloatRenderer;
