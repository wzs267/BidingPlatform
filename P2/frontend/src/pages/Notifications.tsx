import React, { useEffect, useState } from 'react';
import { List, Button, Card, Empty } from 'antd';
import { useSocket } from '../context/SocketContext';
import { Notification } from '../types';
import dayjs from 'dayjs';
import api from '../utils/api';

const Notifications: React.FC = () => {
  const { notifications, markAsRead, markAllAsRead } = useSocket();
  const [allNotifications, setAllNotifications] = useState<Notification[]>([]);

  useEffect(() => {
    loadAllNotifications();
  }, []);

  const loadAllNotifications = async () => {
    try {
      const response = await api.get<Notification[]>('/notifications?limit=100');
      setAllNotifications(response.data);
    } catch (error) {
      console.error('加载通知失败:', error);
    }
  };

  const handleMarkAsRead = async (id: number) => {
    try {
      await api.post(`/notifications/${id}/read`);
      markAsRead(id);
      loadAllNotifications();
    } catch (error) {
      console.error('标记为已读失败:', error);
    }
  };

  return (
    <div style={{ padding: '24px', maxWidth: '800px', margin: '0 auto' }}>
      <Card
        title="通知中心"
        extra={
          <Button onClick={markAllAsRead}>全部标记为已读</Button>
        }
      >
        {allNotifications.length === 0 ? (
          <Empty description="暂无通知" />
        ) : (
          <List
            dataSource={allNotifications}
            renderItem={(item) => (
              <List.Item
                style={{
                  backgroundColor: item.isRead ? 'transparent' : '#f0f7ff',
                  padding: '16px',
                  marginBottom: '8px',
                  borderRadius: '4px',
                }}
                actions={[
                  !item.isRead && (
                    <Button
                      type="link"
                      size="small"
                      onClick={() => handleMarkAsRead(item.id)}
                    >
                      标记已读
                    </Button>
                  ),
                ]}
              >
                <List.Item.Meta
                  title={item.title}
                  description={
                    <div>
                      <div>{item.content}</div>
                      <div style={{ fontSize: '12px', color: '#999', marginTop: '8px' }}>
                        {dayjs(item.createdAt).format('YYYY-MM-DD HH:mm:ss')}
                      </div>
                    </div>
                  }
                />
              </List.Item>
            )}
          />
        )}
      </Card>
    </div>
  );
};

export default Notifications;
