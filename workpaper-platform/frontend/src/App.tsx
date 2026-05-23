import React from 'react';
import { ConfigProvider } from 'antd';
import WorkpaperPage from './pages/WorkpaperPage';

const App: React.FC = () => (
  <ConfigProvider
    theme={{
      token: {
        colorPrimary: '#4569d4',
        borderRadius: 8,
        fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
        fontSize: 14,
      },
      components: {
        Table: {
          headerBg: '#f5f5f5',
          headerColor: '#8c8c8c',
          rowHoverBg: '#f8faff',
          borderColor: '#f0f0f0',
          cellPaddingBlock: 8,
          cellPaddingInline: 12,
        },
        Collapse: {
          headerBg: '#fff',
        },
        Menu: {
          itemSelectedBg: '#eef2ff',
          itemSelectedColor: '#4569d4',
        },
      },
    }}
  >
    <WorkpaperPage />
  </ConfigProvider>
);

export default App;
