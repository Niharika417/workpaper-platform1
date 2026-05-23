import React, { useState } from 'react';
import { Form, Input, Tag, Space } from 'antd';
import type { ParsedNode } from '../../types';
import { useWorkpaperStore } from '../../store/stateCollector';

interface Props {
  node: ParsedNode;
}

const StringRenderer: React.FC<Props> = ({ node }) => {
  const setNodeValue = useWorkpaperStore((s) => s.setNodeValue);
  const [val, setVal] = useState<string>(typeof node.value === 'string' ? node.value : '');

  const handleBlur = () => setNodeValue(node.id, val);

  return (
    <Form.Item
      label={<span style={{ fontSize: 13, color: '#595959' }}>{node.label}</span>}
      style={{ marginBottom: 10 }}
    >
      <Space>
        <Input
          value={val}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) => setVal(e.target.value)}
          onBlur={handleBlur}
          style={{ width: 320, fontSize: 13 }}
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

export default StringRenderer;
