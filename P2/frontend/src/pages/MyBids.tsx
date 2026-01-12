import React, { useEffect, useState } from 'react';
import { Table, Tag, Button, Space, message, Popconfirm } from 'antd';
import { useNavigate } from 'react-router-dom';
import { bidService } from '../services/bidService';
import { Bid, BidStatus } from '../types';
import { useAuth } from '../context/AuthContext';
import { UserRole } from '../types';
import dayjs from 'dayjs';

const MyBids: React.FC = () => {
  const [bids, setBids] = useState<Bid[]>([]);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { hasRole } = useAuth();

  useEffect(() => {
    loadBids();
  }, []);

  const loadBids = async () => {
    setLoading(true);
    try {
      const data = await bidService.getMyBids();
      setBids(data);
    } catch (error: any) {
      message.error(error.response?.data?.error || '加载投标列表失败');
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = async (id: number) => {
    try {
      await bidService.cancelBid(id);
      message.success('投标已取消');
      loadBids();
    } catch (error: any) {
      message.error(error.response?.data?.error || '取消投标失败');
    }
  };

  const getStatusTag = (status: BidStatus) => {
    const statusMap = {
      [BidStatus.PENDING]: { color: 'processing', text: '待处理' },
      [BidStatus.ACCEPTED]: { color: 'success', text: '已接受' },
      [BidStatus.REJECTED]: { color: 'error', text: '已拒绝' },
      [BidStatus.AUTO_REJECTED]: { color: 'default', text: '自动失败' },
    };
    const config = statusMap[status] || { color: 'default', text: status };
    return <Tag color={config.color}>{config.text}</Tag>;
  };

  const columns = [
    {
      title: '项目',
      dataIndex: ['project', 'title'],
      key: 'project',
    },
    {
      title: '报价',
      dataIndex: 'price',
      key: 'price',
      render: (price: number | string) => {
        const numPrice = typeof price === 'string' ? parseFloat(price) : price;
        return `¥${numPrice.toFixed(2)}`;
      },
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (status: BidStatus) => getStatusTag(status),
    },
    {
      title: '提交时间',
      dataIndex: 'createdAt',
      key: 'createdAt',
      render: (text: string) => dayjs(text).format('YYYY-MM-DD HH:mm'),
    },
    {
      title: '操作',
      key: 'action',
      render: (_: any, record: Bid) => (
        <Space>
          <Button
            type="link"
            onClick={() => navigate(`/projects/${record.projectId}`)}
          >
            查看项目
          </Button>
          {record.status === BidStatus.PENDING && (
            <Popconfirm
              title="确定要取消这个投标吗？"
              onConfirm={() => handleCancel(record.id)}
            >
              <Button type="link" danger>
                取消
              </Button>
            </Popconfirm>
          )}
        </Space>
      ),
    },
  ];

  if (!hasRole(UserRole.BIDDER)) {
    return (
      <div style={{ padding: '24px', textAlign: 'center' }}>
        <div>您没有投标方权限</div>
      </div>
    );
  }

  return (
    <div style={{ padding: '24px' }}>
      <h2>我的投标</h2>
      <Table
        columns={columns}
        dataSource={bids}
        loading={loading}
        rowKey="id"
      />
    </div>
  );
};

export default MyBids;
