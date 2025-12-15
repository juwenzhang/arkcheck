import React from 'react';
import { Button, Card, Layout, Typography } from 'antd';
import { GithubOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';

const { Title, Text } = Typography;
const { Content } = Layout;

const AuthPage: React.FC = () => {
  const navigate = useNavigate();
  const serverUrl = import.meta.env.VITE_SERVER_URL || 'http://localhost:3000';

  const handleGithubAuth = () => {
    window.location.href = `${serverUrl}/auth/github`;
  };

  return (
    <Layout style={{ minHeight: '100vh', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
      <Content>
        <Card style={{ width: 400, padding: '24px' }}>
          <Title level={2} style={{ textAlign: 'center' }}>ArkCheck</Title>
          <Text style={{ display: 'block', textAlign: 'center', marginBottom: 24 }}>
            AST 检测 + 依赖可视化工具
          </Text>
          <Button
            type="primary"
            icon={<GithubOutlined />}
            block
            size="large"
            onClick={handleGithubAuth}
          >
            GitHub 授权登录
          </Button>
          <Text style={{ display: 'block', textAlign: 'center', marginTop: 16, color: '#666' }}>
            仅申请仓库只读权限，不会修改你的代码
          </Text>
        </Card>
      </Content>
    </Layout>
  );
};

export default AuthPage;
