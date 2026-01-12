import React, { useEffect, useState } from 'react';
import { Table, Button, Tag, Space, message, Card } from 'antd';
import { useNavigate } from 'react-router-dom';
import { projectService } from '../services/projectService';
import { Project, ProjectStatus } from '../types';
import { useAuth } from '../context/AuthContext';
import { UserRole } from '../types';
import dayjs from 'dayjs';

const BidList: React.FC = () => {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { hasRole } = useAuth();

  useEffect(() => {
    loadProjects();
  }, []);

  const loadProjects = async () => {
    setLoading(true);
    try {
      const data = await projectService.getPublishedProjects();
      setProjects(data);
    } catch (error: any) {
      message.error(error.response?.data?.error || '加载项目列表失败');
    } finally {
      setLoading(false);
    }
  };

  const getStatusTag = (status: ProjectStatus) => {
    const statusMap = {
      [ProjectStatus.PUBLISHED]: { color: 'processing', text: '已发布' },
      [ProjectStatus.ACCEPTED]: { color: 'success', text: '已接受' },
      [ProjectStatus.CANCELLED]: { color: 'error', text: '已取消' },
    };
    const config = statusMap[status] || { color: 'default', text: status };
    return <Tag color={config.color}>{config.text}</Tag>;
  };

  const columns = [
    {
      title: '项目标题',
      dataIndex: 'title',
      key: 'title',
    },
    {
      title: '预算范围',
      dataIndex: 'budgetRange',
      key: 'budgetRange',
    },
    {
      title: '截止时间',
      dataIndex: 'deadline',
      key: 'deadline',
      render: (text: string) => dayjs(text).format('YYYY-MM-DD HH:mm'),
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (status: ProjectStatus) => getStatusTag(status),
    },
    {
      title: '操作',
      key: 'action',
      render: (_: any, record: Project) => (
        <Space>
          <Button
            type="link"
            onClick={() => navigate(`/projects/${record.id}`)}
          >
            查看详情
          </Button>
          {record.status === ProjectStatus.PUBLISHED &&
            new Date(record.deadline) > new Date() && (
              <Button
                type="primary"
                onClick={() => navigate(`/bids/create?projectId=${record.id}`)}
              >
                投标
              </Button>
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
      <Card>
        <h2>可投标项目</h2>
        <Table
          columns={columns}
          dataSource={projects}
          loading={loading}
          rowKey="id"
        />
      </Card>
    </div>
  );
};

export default BidList;
