import React, { useEffect, useState, useCallback } from 'react';
import {
  Layout, Menu, Button, Typography, Space, Tag, Spin, Alert,
  Tabs, Badge, Tooltip, Divider, message,
} from 'antd';
import {
  FileTextOutlined, SaveOutlined, ReloadOutlined, CodeOutlined,
  AppstoreOutlined, CheckCircleOutlined, ApiOutlined, DatabaseOutlined,
  ThunderboltOutlined, PlusSquareOutlined,
} from '@ant-design/icons';
import type { MenuProps } from 'antd';
import type { WorkpaperListItem, WorkpaperSchema, ValidationError } from '../types';
import { workpaperApi } from '../services/workpaperApi';
import { compileSchema, getCachedIds, clearCache } from '../engine/schemaCompiler';
import { useWorkpaperStore, computeDiff } from '../store/stateCollector';
import DynamicRenderer from '../components/DynamicRenderer';

const { Header, Sider, Content } = Layout;
const { Title, Text } = Typography;

const WorkpaperPage: React.FC = () => {
  const [workpapers, setWorkpapers] = useState<WorkpaperListItem[]>([]);
  const [activeId, setActiveId] = useState<string>('BRC');
  const [schema, setSchema] = useState<WorkpaperSchema | null>(null);
  const [validationErrors, setValidationErrors] = useState<ValidationError[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState<string>('workpaper');
  const [rawJson, setRawJson] = useState<any>(null);
  const [siderCollapsed, setSiderCollapsed] = useState(false);
  const [messageApi, contextHolder] = message.useMessage();

  const { changes, setActiveWorkpaper, resetChanges } = useWorkpaperStore();
  const changeCount = Object.keys(changes).length;

  // ── Load workpaper list ──────────────────────────────────
  useEffect(() => {
    workpaperApi.listWorkpapers().then(setWorkpapers).catch(() => {
      setWorkpapers([
        { id: 'BRC', label: 'Bank Reconciliation Checklist', metadata: { period: '2024-Q4' } },
        { id: 'GST', label: 'GST Return Workpaper', metadata: { period: '2024-Q4' } },
        { id: 'ABN', label: 'ABN Withholding Workpaper', metadata: { period: '2024-Q4' } },
      ]);
    });
  }, []);

  // ── Load single workpaper ────────────────────────────────
  const loadWorkpaper = useCallback(async (id: string) => {
    setLoading(true);
    setSchema(null);
    setValidationErrors([]);
    clearCache(id);
    setActiveWorkpaper(id);
    try {
      const res = await workpaperApi.getWorkpaper(id);
      setRawJson(res.data);
      const compiled = compileSchema(id, res.data);
      setSchema(compiled.parsed);
      setValidationErrors(compiled.errors);
    } catch {
      messageApi.error(`Failed to load workpaper "${id}"`);
    } finally {
      setLoading(false);
    }
  }, [setActiveWorkpaper, messageApi]);

  useEffect(() => { loadWorkpaper(activeId); }, [activeId]); // eslint-disable-line

  // ── Save handler ─────────────────────────────────────────
  const handleSave = useCallback(async () => {
    if (changeCount === 0) { messageApi.info('No changes to save'); return; }
    setSaving(true);
    try {
      const diff = computeDiff(changes);
      await workpaperApi.saveChanges({ workpaperId: activeId, changes: diff });
      resetChanges();
      messageApi.success(`Saved ${diff.length} change(s)`);
    } catch {
      messageApi.error('Save failed');
    } finally {
      setSaving(false);
    }
  }, [activeId, changes, changeCount, resetChanges, messageApi]);

  // ── Sidebar menu items ───────────────────────────────────
  const menuItems: MenuProps['items'] = workpapers.map((wp) => ({
    key: wp.id,
    icon: <FileTextOutlined />,
    label: (
      <div style={{ lineHeight: '1.3' }}>
        <div style={{ fontWeight: 500, fontSize: 13 }}>{wp.id}</div>
        <div style={{ fontSize: 11, color: '#8c8c8c', whiteSpace: 'normal' }}>{wp.label}</div>
      </div>
    ),
    style: { height: 'auto', paddingTop: 8, paddingBottom: 8 },
  }));

  const cachedIds = getCachedIds();

  return (
    <Layout style={{ minHeight: '100vh' }}>
      {contextHolder}

      {/* ── HEADER ── */}
      <Header style={{ background: '#fff', borderBottom: '1px solid #f0f0f0', padding: '0 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: 56, position: 'sticky', top: 0, zIndex: 100 }}>
        <Space size={12}>
          <div style={{ width: 32, height: 32, borderRadius: 8, background: '#4569d4', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <AppstoreOutlined style={{ color: '#fff', fontSize: 17 }} />
          </div>
          <Title level={5} style={{ margin: 0, fontSize: 16 }}>Dynamic Workpaper Platform</Title>
          <Tag color="blue" style={{ fontSize: 11, fontWeight: 400 }}>metadata-driven</Tag>
        </Space>

        <Space size={8}>
          {changeCount > 0 && (
            <Badge count={changeCount} size="small">
              <Tag color="orange" style={{ fontSize: 12 }}>Unsaved changes</Tag>
            </Badge>
          )}
          <Tooltip title="Reload workpaper">
            <Button icon={<ReloadOutlined />} onClick={() => loadWorkpaper(activeId)} size="small" />
          </Tooltip>
          <Button type="primary" icon={<SaveOutlined />} onClick={handleSave} loading={saving} style={{ background: '#4569d4' }}>
            Save{changeCount > 0 ? ` (${changeCount})` : ''}
          </Button>
        </Space>
      </Header>

      <Layout>
        {/* ── SIDER ── */}
        <Sider
          collapsible
          collapsed={siderCollapsed}
          onCollapse={setSiderCollapsed}
          width={220}
          collapsedWidth={60}
          theme="light"
          style={{ background: '#fff', borderRight: '1px solid #f0f0f0', overflow: 'auto', height: 'calc(100vh - 56px)', position: 'sticky', top: 56 }}
        >
          {!siderCollapsed && (
            <div style={{ padding: '12px 16px 4px', fontSize: 11, fontWeight: 600, color: '#8c8c8c', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
              Workpapers
            </div>
          )}

          <Menu
            mode="inline"
            selectedKeys={[activeId]}
            items={menuItems}
            onSelect={({ key }) => setActiveId(key)}
            style={{ border: 'none' }}
          />

          {!siderCollapsed && (
            <>
              <Divider style={{ margin: '8px 0' }} />
              <div style={{ padding: '4px 16px 16px' }}>
                <div style={{ fontSize: 11, fontWeight: 600, color: '#8c8c8c', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 8 }}>
                  Engine Status
                </div>
                {[
                  { label: 'JSON Parser' },
                  { label: 'Schema Compiler' },
                  { label: `Cache (${cachedIds.length})` },
                  { label: 'Template Engine' },
                  { label: 'Dynamic Renderer' },
                ].map((item) => (
                  <div key={item.label} style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '3px 0', fontSize: 12 }}>
                    <CheckCircleOutlined style={{ color: '#52c41a', fontSize: 12 }} />
                    <span style={{ color: '#595959' }}>{item.label}</span>
                  </div>
                ))}

                <div style={{ marginTop: 12, padding: '10px 12px', background: '#f6ffed', borderRadius: 6, border: '1px dashed #b7eb8f' }}>
                  <div style={{ fontSize: 11, fontWeight: 600, color: '#389e0d', marginBottom: 3 }}>
                    <PlusSquareOutlined /> Add workpaper
                  </div>
                  <div style={{ fontSize: 11, color: '#52c41a', lineHeight: 1.4 }}>
                    Drop JSON in backend/workpapers/ — auto-renders, zero code
                  </div>
                </div>
              </div>
            </>
          )}
        </Sider>

        {/* ── CONTENT ── */}
        <Content style={{ padding: 24, background: '#f5f5f5', minHeight: 'calc(100vh - 56px)' }}>
          {loading ? (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 300 }}>
              <Spin size="large" tip="Loading workpaper..." />
            </div>
          ) : schema ? (
            <>
              {/* Workpaper header */}
              <div style={{ background: '#fff', borderRadius: 10, padding: '16px 20px', marginBottom: 16, border: '1px solid #e8e8e8' }}>
                <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
                  <div>
                    <Title level={4} style={{ margin: 0, marginBottom: 6, fontSize: 18 }}>{schema.label}</Title>
                    <Space wrap>
                      {schema.metadata && Object.entries(schema.metadata).map(([k, v]) => (
                        <Tag key={k} style={{ fontSize: 12 }}>{k}: {v}</Tag>
                      ))}
                      {validationErrors.length === 0 ? (
                        <Tag icon={<CheckCircleOutlined />} color="success" style={{ fontSize: 12 }}>Valid schema</Tag>
                      ) : (
                        <Tag color="warning" style={{ fontSize: 12 }}>{validationErrors.length} warning(s)</Tag>
                      )}
                    </Space>
                  </div>
                  <Tabs
                    activeKey={activeTab}
                    onChange={setActiveTab}
                    size="small"
                    items={[
                      { key: 'workpaper', label: 'Workpaper' },
                      { key: 'schema', label: 'Schema' },
                      { key: 'debug', label: 'Debug' },
                    ]}
                    style={{ marginBottom: 0 }}
                  />
                </div>
              </div>

              {/* Workpaper tab */}
              {activeTab === 'workpaper' && (
                <DynamicRenderer schema={schema} errors={validationErrors} />
              )}

              {/* Schema JSON tab */}
              {activeTab === 'schema' && (
                <div style={{ background: '#1e1e2e', borderRadius: 10, padding: 20, overflow: 'auto', maxHeight: 600 }}>
                  <pre style={{ margin: 0, fontSize: 12, color: '#cdd6f4', fontFamily: 'monospace', lineHeight: 1.7 }}>
                    {JSON.stringify(schema, null, 2)}
                  </pre>
                </div>
              )}

              {/* Debug tab */}
              {activeTab === 'debug' && (
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                  {/* Cache */}
                  <div style={{ background: '#fff', borderRadius: 10, padding: 16, border: '1px solid #e8e8e8' }}>
                    <Title level={5} style={{ marginTop: 0, fontSize: 14 }}>Schema Cache</Title>
                    {cachedIds.length === 0
                      ? <Text type="secondary" style={{ fontSize: 13 }}>Empty</Text>
                      : cachedIds.map((id) => <Tag key={id} color="blue" style={{ marginBottom: 4 }}>{id} ✓</Tag>)
                    }
                  </div>

                  {/* Changes */}
                  <div style={{ background: '#fff', borderRadius: 10, padding: 16, border: '1px solid #e8e8e8' }}>
                    <Title level={5} style={{ marginTop: 0, fontSize: 14 }}>Pending Changes ({changeCount})</Title>
                    {changeCount === 0
                      ? <Text type="secondary" style={{ fontSize: 13 }}>No unsaved changes</Text>
                      : Object.keys(changes).map((id) => (
                        <Tag key={id} color="orange" style={{ marginBottom: 4, fontFamily: 'monospace', fontSize: 11 }}>{id}</Tag>
                      ))
                    }
                  </div>

                  {/* Validation */}
                  <div style={{ background: '#fff', borderRadius: 10, padding: 16, border: '1px solid #e8e8e8' }}>
                    <Title level={5} style={{ marginTop: 0, fontSize: 14 }}>Validation ({validationErrors.length})</Title>
                    {validationErrors.length === 0
                      ? <Text style={{ color: '#52c41a', fontSize: 13 }}>✓ Schema valid</Text>
                      : validationErrors.map((e: ValidationError, i: number) => (
                        <Alert key={i} type={e.severity} message={`[${e.id}] ${e.msg}`} style={{ marginBottom: 4, fontSize: 12 }} showIcon />
                      ))
                    }
                  </div>

                  {/* Raw JSON */}
                  <div style={{ background: '#1e1e2e', borderRadius: 10, padding: 16, overflow: 'auto', maxHeight: 260 }}>
                    <div style={{ fontSize: 12, color: '#6c7086', marginBottom: 6, fontFamily: 'monospace' }}>// Raw JSON</div>
                    <pre style={{ margin: 0, fontSize: 11, color: '#cdd6f4', fontFamily: 'monospace', lineHeight: 1.6 }}>
                      {JSON.stringify(rawJson, null, 2)}
                    </pre>
                  </div>
                </div>
              )}
            </>
          ) : (
            <Alert type="info" message="Select a workpaper from the sidebar" showIcon />
          )}
        </Content>
      </Layout>
    </Layout>
  );
};

export default WorkpaperPage;
