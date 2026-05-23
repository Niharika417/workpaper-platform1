import React from 'react';
import { Alert, Space, Typography } from 'antd';
import type { WorkpaperSchema, ValidationError } from '../types';
import SectionBlock from './ui/SectionBlock';

const { Text } = Typography;

interface Props {
  schema: WorkpaperSchema | null;
  errors: ValidationError[];
}

// ============================================================
// DYNAMIC RENDERER
// Pipeline: Validate → Traverse → Dispatch → Recurse → Render
// ============================================================

const DynamicRenderer: React.FC<Props> = ({ schema, errors }) => {
  const blockingErrors = errors.filter((e: ValidationError) => e.severity === 'error');
  const warnings = errors.filter((e: ValidationError) => e.severity === 'warning');

  if (blockingErrors.length > 0) {
    return (
      <Space direction="vertical" style={{ width: '100%' }}>
        {blockingErrors.map((e: ValidationError, i: number) => (
          <Alert key={i} type="error" showIcon message={`[${e.id}] ${e.msg}`} style={{ fontSize: 13 }} />
        ))}
      </Space>
    );
  }

  if (!schema) return null;

  return (
    <Space direction="vertical" style={{ width: '100%' }} size={0}>
      {warnings.length > 0 && (
        <Alert
          type="warning"
          showIcon
          message={<Text style={{ fontSize: 13 }}>{warnings.length} schema warning(s)</Text>}
          style={{ marginBottom: 12 }}
        />
      )}
      {schema.children.map((section) => (
        <SectionBlock key={section.id} node={section} />
      ))}
    </Space>
  );
};

export default DynamicRenderer;
