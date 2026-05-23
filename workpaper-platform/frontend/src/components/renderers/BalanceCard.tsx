import React from 'react';
import { Row, Col, Statistic, Tag, Space } from 'antd';
import { CheckCircleOutlined, WarningOutlined, CreditCardOutlined } from '@ant-design/icons';
import type { ParsedNode } from '../../types';

interface Props {
  node: ParsedNode;
}

const fmt = (v: number) =>
  v.toLocaleString('en-AU', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const BalanceCard: React.FC<Props> = ({ node }) => {
  const v = node.value || {};
  const bankBal: number = v.bankBalance ?? 0;
  const bookBal: number = v.bookBalance ?? 0;
  const diff: number = Math.abs(v.difference ?? bankBal - bookBal);
  const reconciled = diff < 0.01;

  return (
    <div style={{ border: '1px solid #e8e8e8', borderRadius: 8, overflow: 'hidden', marginBottom: 16, background: '#fff' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 16px', borderBottom: '1px solid #f0f0f0' }}>
        <Space size={8}>
          <CreditCardOutlined style={{ color: '#7c3aed', fontSize: 16 }} />
          <span style={{ fontWeight: 600, fontSize: 14, color: '#1a1a2e' }}>{node.label}</span>
        </Space>
        <Tag style={{ borderRadius: 4, fontSize: 12, border: '1px solid #d9d9d9', background: '#fff', color: '#595959' }}>
          balanceCard
        </Tag>
      </div>

      {/* Stat cards */}
      <div style={{ padding: '20px 24px' }}>
        <Row gutter={16}>
          {/* Bank Balance */}
          <Col span={8}>
            <div style={{ background: '#f8faff', borderRadius: 8, padding: '16px 20px', border: '1px solid #e6f0ff' }}>
              <div style={{ fontSize: 12, color: '#8c8c8c', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: 8 }}>
                Bank Balance
              </div>
              <div style={{ fontSize: 22, fontWeight: 600, color: '#1677ff' }}>
                ${fmt(bankBal)}
              </div>
            </div>
          </Col>

          {/* Book Balance */}
          <Col span={8}>
            <div style={{ background: '#f8faff', borderRadius: 8, padding: '16px 20px', border: '1px solid #e6f0ff' }}>
              <div style={{ fontSize: 12, color: '#8c8c8c', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: 8 }}>
                Book Balance
              </div>
              <div style={{ fontSize: 22, fontWeight: 600, color: '#1677ff' }}>
                ${fmt(bookBal)}
              </div>
            </div>
          </Col>

          {/* Difference / Reconciled */}
          <Col span={8}>
            <div
              style={{
                background: reconciled ? '#f6ffed' : '#fff7e6',
                borderRadius: 8,
                padding: '16px 20px',
                border: `1px solid ${reconciled ? '#b7eb8f' : '#ffd591'}`,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginBottom: 8 }}>
                {reconciled
                  ? <CheckCircleOutlined style={{ color: '#52c41a', fontSize: 13 }} />
                  : <WarningOutlined style={{ color: '#fa8c16', fontSize: 13 }} />
                }
                <span style={{ fontSize: 12, color: reconciled ? '#389e0d' : '#d46b08', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                  {reconciled ? 'Reconciled' : 'Difference'}
                </span>
              </div>
              <div style={{ fontSize: 22, fontWeight: 600, color: reconciled ? '#52c41a' : '#fa8c16' }}>
                ${fmt(diff)}
              </div>
            </div>
          </Col>
        </Row>
      </div>
    </div>
  );
};

export default BalanceCard;
