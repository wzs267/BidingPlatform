import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Card, Descriptions, Tag, Button, Space, message, Table, Popconfirm } from 'antd';
import { projectService } from '../services/projectService';
import { bidService } from '../services/bidService';
import { Project, Bid, ProjectStatus, BidStatus } from '../types';
import { useAuth } from '../context/AuthContext';
import { UserRole } from '../types';
import dayjs from 'dayjs';

const ProjectDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user, hasRole } = useAuth();
  const [project, setProject] = useState<Project | null>(null);
  const [bids, setBids] = useState<Bid[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (id) {
      loadProject();
    }
  }, [id]);

  const loadProject = async () => {
    if (!id) return;
    setLoading(true);
    try {
      const data = await projectService.getProject(parseInt(id));
      setProject(data);
      // 如果是发布方，加载投标列表
      if (hasRole(UserRole.PUBLISHER) && data.publisherId === user?.id) {
        loadBids();
      }
    } catch (error: any) {
      message.error(error.response?.data?.error || '加载项目失败');
    } finally {
      setLoading(false);
    }
  };

  const loadBids = async () => {
    if (!id) return;
    try {
      const data = await bidService.getBidsByProject(parseInt(id));
      setBids(data);
    } catch (error: any) {
      message.error(error.response?.data?.error || '加载投标列表失败');
    }
  };

  const handleAcceptBid = async (bidId: number) => {
    try {
      await bidService.acceptBid(bidId);
      message.success('投标已接受');
      loadProject();
      loadBids();
    } catch (error: any) {
      message.error(error.response?.data?.error || '接受投标失败');
    }
  };

  const handleRejectBid = async (bidId: number) => {
    try {
      await bidService.rejectBid(bidId);
      message.success('投标已拒绝');
      loadBids();
    } catch (error: any) {
      message.error(error.response?.data?.error || '拒绝投标失败');
    }
  };

  const getStatusTag = (status: ProjectStatus) => {
    const statusMap = {
      [ProjectStatus.DRAFT]: { color: 'default', text: '草稿' },
      [ProjectStatus.PUBLISHED]: { color: 'processing', text: '已发布' },
      [ProjectStatus.ACCEPTED]: { color: 'success', text: '已接受' },
      [ProjectStatus.CANCELLED]: { color: 'error', text: '已取消' },
    };
    const config = statusMap[status] || { color: 'default', text: status };
    return <Tag color={config.color}>{config.text}</Tag>;
  };

  const getBidStatusTag = (status: BidStatus) => {
    const statusMap = {
      [BidStatus.PENDING]: { color: 'processing', text: '待处理' },
      [BidStatus.ACCEPTED]: { color: 'success', text: '已接受' },
      [BidStatus.REJECTED]: { color: 'error', text: '已拒绝' },
      [BidStatus.AUTO_REJECTED]: { color: 'default', text: '自动拒绝' },
    };
    const config = statusMap[status] || { color: 'default', text: status };
    return <Tag color={config.color}>{config.text}</Tag>;
  };

  if (loading) {
    return (
      <div style={{ padding: '24px', textAlign: 'center' }}>
        <div>加载中...</div>
      </div>
    );
  }

  if (!project) {
    return (
      <div style={{ padding: '24px', textAlign: 'center' }}>
        <div>项目不存在</div>
      </div>
    );
  }

  const isPublisher = hasRole(UserRole.PUBLISHER) && project.publisherId === user?.id;
  const canBid = hasRole(UserRole.BIDDER) && project.status === ProjectStatus.PUBLISHED;

  const bidColumns = [
    {
      title: '投标方',
      dataIndex: ['bidder', 'username'],
      key: 'bidder',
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
      title: '联系方式',
      dataIndex: 'contactInfo',
      key: 'contactInfo',
    },
    {
      title: '技术范围',
      dataIndex: 'techScope',
      key: 'techScope',
      ellipsis: true,
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (status: BidStatus) => getBidStatusTag(status),
    },
    {
      title: '操作',
      key: 'action',
      render: (_: any, record: Bid) => (
        <Space>
          {record.status === BidStatus.PENDING && (
            <>
              <Popconfirm
                title="确定要接受这个投标吗？接受后其他投标将自动失败。"
                onConfirm={() => handleAcceptBid(record.id)}
              >
                <Button type="link" size="small">
                  接受
                </Button>
              </Popconfirm>
              <Button
                type="link"
                danger
                size="small"
                onClick={() => handleRejectBid(record.id)}
              >
                拒绝
              </Button>
            </>
          )}
        </Space>
      ),
    },
  ];

  return (
    <div style={{ padding: '24px', maxWidth: '1200px', margin: '0 auto' }}>
      <Card
        title={project.title}
        extra={
          <Space>
            {isPublisher && project.status === ProjectStatus.DRAFT && (
              <>
                <Button onClick={() => navigate(`/projects/${project.id}/edit`)}>
                  编辑
                </Button>
                <Button type="primary" onClick={() => projectService.publishProject(project.id)}>
                  发布
                </Button>
              </>
            )}
            {isPublisher && project.status === ProjectStatus.PUBLISHED && (
              <Button danger onClick={() => projectService.cancelProject(project.id)}>
                取消项目
              </Button>
            )}
          </Space>
        }
      >
        <Descriptions column={2} bordered>
          <Descriptions.Item label="状态">
            {getStatusTag(project.status)}
          </Descriptions.Item>
          <Descriptions.Item label="预算范围">
            {project.budgetRange}
          </Descriptions.Item>
          <Descriptions.Item label="截止时间">
            {dayjs(project.deadline).format('YYYY-MM-DD HH:mm')}
          </Descriptions.Item>
          <Descriptions.Item label="创建时间">
            {dayjs(project.createdAt).format('YYYY-MM-DD HH:mm')}
          </Descriptions.Item>
          <Descriptions.Item label="描述" span={2}>
            {project.description}
          </Descriptions.Item>
        </Descriptions>

        {isPublisher && (
          <div style={{ marginTop: '24px' }}>
            <h3>投标列表</h3>
            <Table
              columns={bidColumns}
              dataSource={bids}
              rowKey="id"
              pagination={false}
            />
          </div>
        )}

        {canBid && (
          <div style={{ marginTop: '24px' }}>
            <Button
              type="primary"
              onClick={() => navigate(`/bids/create?projectId=${project.id}`)}
            >
              提交投标
            </Button>
          </div>
        )}
      </Card>
    </div>
  );
};

export default ProjectDetail;
