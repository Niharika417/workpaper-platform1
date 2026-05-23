import React, { memo } from 'react';
import { Alert } from 'antd';
import type { ParsedNode } from '../types';
import { getRenderer } from '../engine/templateEngine';

interface Props {
  node: ParsedNode;
  depth?: number;
}

// ============================================================
// NODE RENDERER
// 1. Receives ParsedNode
// 2. Resolves type via templateEngine registry
// 3. Recursively renders children for object containers
// 4. Dispatches to correct Component
// ============================================================

const NodeRenderer: React.FC<Props> = memo(({ node, depth = 0 }) => {
  if (!node) return null;

  // Object container — recurse into children
  if (node.type === 'object' && node.children.length > 0) {
    return (
      <div>
        {node.children.map((child: ParsedNode) => (
          <NodeRenderer key={child.id} node={child} depth={depth + 1} />
        ))}
      </div>
    );
  }

  const Component = getRenderer(node.type);

  if (!Component) {
    return (
      <Alert
        type="warning"
        message={`Unsupported node type: "${node.type}" (${node.id})`}
        style={{ marginBottom: 8, fontSize: 12 }}
        showIcon
      />
    );
  }

  return <Component node={node} />;
});

export default NodeRenderer;
