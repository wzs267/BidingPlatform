import React, { useState } from 'react';
import { Badge, Popover, List, Button, Empty } from 'antd';
import { BellOutlined } from '@ant-design/icons';
import { useSocket } from '../context/SocketContext';
import { Notification } from '../types';
import dayjs from 'dayjs';

const NotificationBell: React.FC = () => {
  const { notifications, unreadCount, markAsRead, markAllAsRead } = useSocket();
  const [visible, setVisible] = useState(false);

  const unreadNotifications = notifications.filter((n) => !n.isRead);

  const handleClick = (notification: Notification) => {
    if (!notification.isRead) {
      markAsRead(notification.id);
    }
    setVisible(false);
  };

  const content = (
    <div style={{ width: 300, maxHeight: 400, overflowY: 'auto' }}>
      <div style={{ padding: '8px 16px', borderBottom: '1px solid #f0f0f0', display: 'flex', justifyContent: 'space-between' }}>
        <span>通知</span>
        {unreadCount > 0 && (
          <Button type="link" size="small" onClick={markAllAsRead}>
            全部已读
          </Button>
        )}
      </div>
      {unreadNotifications.length === 0 ? (
        <Empty description="暂无通知" style={{ padding: '20px' }} />
      ) : (
        <List
          dataSource={unreadNotifications}
          renderItem={(item) => (
            <List.Item
              style={{
                cursor: 'pointer',
                backgroundColor: item.isRead ? 'transparent' : '#f0f7ff',
                padding: '12px 16px',
              }}
              onClick={() => handleClick(item)}
            >
              <List.Item.Meta
                title={item.title}
                description={
                  <div>
                    <div>{item.content}</div>
                    <div style={{ fontSize: '12px', color: '#999', marginTop: '4px' }}>
                      {dayjs(item.createdAt).fromNow()}
                    </div>
                  </div>
                }
              />
            </List.Item>
          )}
        />
      )}
    </div>
  );

  return (
    <Popover
      content={content}
      title={null}
      trigger="click"
      visible={visible}
      onVisibleChange={setVisible}
      placement="bottomRight"
    >
      <Badge count={unreadCount} size="small">
        <BellOutlined style={{ fontSize: '20px', cursor: 'pointer' }} />
      </Badge>
    </Popover>
  );
};

export default NotificationBell;
