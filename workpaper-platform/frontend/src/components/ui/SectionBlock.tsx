import React, { useState } from 'react';
import { Collapse, Tag, Space, Form } from 'antd';
import { FolderOutlined } from '@ant-design/icons';
import type { ParsedNode } from '../../types';
import NodeRenderer from '../NodeRenderer';

interface Props {
  node: ParsedNode;
}

// ============================================================
// SECTION BLOCK — Ant Design Collapse v5 (items API)
// ============================================================

const SectionBlock: React.FC<Props> = ({ node }) => {
  const renderContent = () => {
    // Direct-render leaf types
    if (['balanceCard', 'manualJournal', 'table'].includes(node.type)) {
      return <NodeRenderer node={node} depth={0} />;
    }

    if (node.children && node.children.length > 0) {
      return (
        <div>
          {node.children.map((child: ParsedNode) => {
            // Nested object with float/string fields — wrap in Form
            if (child.type === 'object' && child.children.length > 0) {
              return (
                <div key={child.id} style={{ marginBottom: 16 }}>
                  {child.label && (
                    <div style={{ fontSize: 13, fontWeight: 500, color: '#595959', marginBottom: 10, paddingBottom: 6, borderBottom: '1px solid #f5f5f5' }}>
                      {child.label}
                    </div>
                  )}
                  <Form layout="horizontal" labelCol={{ span: 10 }} wrapperCol={{ span: 14 }}>
                    {child.children.map((leaf: ParsedNode) => (
                      <NodeRenderer key={leaf.id} node={leaf} depth={1} />
                    ))}
                  </Form>
                </div>
              );
            }
            return <NodeRenderer key={child.id} node={child} depth={0} />;
          })}
        </div>
      );
    }

    return <NodeRenderer node={node} depth={0} />;
  };

  const collapseItems = [
    {
      key: 'section',
      label: (
        <Space size={8}>
          <FolderOutlined style={{ color: '#4569d4', fontSize: 15 }} />
          <span style={{ fontWeight: 600, fontSize: 14, color: '#1a1a2e' }}>{node.label}</span>
          <span style={{ fontSize: 11, color: '#bfbfbf', fontFamily: 'monospace' }}>{node.id}</span>
        </Space>
      ),
      extra: (
        <Tag
          style={{ borderRadius: 4, fontSize: 11, padding: '0 7px', border: '1px solid #e8e8e8', background: '#fafafa', color: '#8c8c8c', marginRight: 0 }}
          onClick={(e: React.MouseEvent) => e.stopPropagation()}
        >
          {node.type}
        </Tag>
      ),
      children: renderContent(),
    },
  ];

  return (
    <Collapse
      defaultActiveKey={['section']}
      expandIconPosition="end"
      items={collapseItems}
      style={{ marginBottom: 12, border: '1px solid #e8e8e8', borderRadius: 8, background: '#fff' }}
    />
  );
};

export default SectionBlock;
