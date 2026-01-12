import React from 'react';
import { Layout, Button, Dropdown, Avatar, Space } from 'antd';
import { useAuth } from '../context/AuthContext';
import { UserRole } from '../types';
import { useNavigate } from 'react-router-dom';
import NotificationBell from '../components/NotificationBell';
import {
  UserOutlined,
  LogoutOutlined,
  SettingOutlined,
} from '@ant-design/icons';

const { Header, Content } = Layout;

const Home: React.FC = () => {
  const { user, logout, hasRole } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const userMenuItems = [
    {
      key: 'profile',
      icon: <UserOutlined />,
      label: '个人资料',
    },
    {
      key: 'notifications',
      icon: <SettingOutlined />,
      label: '通知中心',
      onClick: () => navigate('/notifications'),
    },
    {
      type: 'divider' as const,
    },
    {
      key: 'logout',
      icon: <LogoutOutlined />,
      label: '退出登录',
      onClick: handleLogout,
    },
  ];

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ color: 'white', fontSize: '20px', fontWeight: 'bold' }}>
          投标平台
        </div>
        <Space>
          {user && (
            <>
              <NotificationBell />
              <Dropdown menu={{ items: userMenuItems }} placement="bottomRight">
                <Button type="text" style={{ color: 'white' }}>
                  <Avatar size="small" icon={<UserOutlined />} />
                  <span style={{ marginLeft: 8 }}>{user.username}</span>
                </Button>
              </Dropdown>
            </>
          )}
        </Space>
      </Header>
      <Content style={{ padding: '24px', background: '#fff' }}>
        <div>
          <h1>欢迎, {user?.username}!</h1>
          <p>您当前的身份：</p>
          <ul>
            {hasRole(UserRole.PUBLISHER) && <li>发布方</li>}
            {hasRole(UserRole.BIDDER) && <li>投标方</li>}
          </ul>
          <div style={{ marginTop: '24px' }}>
            {hasRole(UserRole.PUBLISHER) && (
              <Button
                type="primary"
                size="large"
                onClick={() => navigate('/projects')}
                style={{ marginRight: '16px' }}
              >
                我的项目
              </Button>
            )}
            {hasRole(UserRole.BIDDER) && (
              <>
                <Button
                  type="primary"
                  size="large"
                  onClick={() => navigate('/bids')}
                  style={{ marginRight: '16px' }}
                >
                  可投标项目
                </Button>
                <Button
                  size="large"
                  onClick={() => navigate('/bids/my')}
                >
                  我的投标
                </Button>
              </>
            )}
          </div>
        </div>
      </Content>
    </Layout>
  );
};

export default Home;
