import React, { useEffect, useState } from 'react';
import { Table, Button, Tag, Space, message, Popconfirm } from 'antd';
import { useNavigate } from 'react-router-dom';
import { PlusOutlined, EyeOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';
import { projectService } from '../services/projectService';
import { Project, ProjectStatus } from '../types';
import { useAuth } from '../context/AuthContext';
import { UserRole } from '../types';
import dayjs from 'dayjs';

const ProjectList: React.FC = () => {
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
      const data = await projectService.getMyProjects();
      setProjects(data);
    } catch (error: any) {
      message.error(error.response?.data?.error || '加载项目列表失败');
    } finally {
      setLoading(false);
    }
  };

  const handlePublish = async (id: number) => {
    try {
      await projectService.publishProject(id);
      message.success('项目发布成功');
      loadProjects();
    } catch (error: any) {
      message.error(error.response?.data?.error || '发布失败');
    }
  };

  const handleCancel = async (id: number) => {
    try {
      await projectService.cancelProject(id);
      message.success('项目已取消');
      loadProjects();
    } catch (error: any) {
      message.error(error.response?.data?.error || '取消失败');
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await projectService.deleteProject(id);
      message.success('项目删除成功');
      loadProjects();
    } catch (error: any) {
      message.error(error.response?.data?.error || '删除失败');
    }
  };

  const getStatusTag = (status: ProjectStatus) => {
    const statusMap = {
      [ProjectStatus.DRAFT]: { color: 'default', text: '草稿' },
      [ProjectStatus.PUBLISHED]: { color: 'processing', text: '已发布' },
      [ProjectStatus.ACCEPTED]: { color: 'success', text: '已接受' },
      [ProjectStatus.CANCELLED]: { color: 'error', text: '已取消' },
      [ProjectStatus.CLOSED]: { color: 'default', text: '已关闭' },
    };
    const config = statusMap[status] || { color: 'default', text: status };
    return <Tag color={config.color}>{config.text}</Tag>;
  };

  const columns = [
    {
      title: '标题',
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
            icon={<EyeOutlined />}
            onClick={() => navigate(`/projects/${record.id}`)}
          >
            查看
          </Button>
          {record.status === ProjectStatus.DRAFT && (
            <>
              <Button
                type="link"
                icon={<EditOutlined />}
                onClick={() => navigate(`/projects/${record.id}/edit`)}
              >
                编辑
              </Button>
              <Button
                type="link"
                onClick={() => handlePublish(record.id)}
              >
                发布
              </Button>
              <Popconfirm
                title="确定要删除这个项目吗？"
                onConfirm={() => handleDelete(record.id)}
              >
                <Button type="link" danger icon={<DeleteOutlined />}>
                  删除
                </Button>
              </Popconfirm>
            </>
          )}
          {record.status === ProjectStatus.PUBLISHED && (
            <Button
              type="link"
              danger
              onClick={() => handleCancel(record.id)}
            >
              取消
            </Button>
          )}
        </Space>
      ),
    },
  ];

  if (!hasRole(UserRole.PUBLISHER)) {
    return (
      <div style={{ padding: '24px', textAlign: 'center' }}>
        <div>您没有发布方权限</div>
      </div>
    );
  }

  return (
    <div style={{ padding: '24px' }}>
      <div style={{ marginBottom: '16px', display: 'flex', justifyContent: 'space-between' }}>
        <h2>我的项目</h2>
        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={() => navigate('/projects/create')}
        >
          创建项目
        </Button>
      </div>
      <Table
        columns={columns}
        dataSource={projects}
        loading={loading}
        rowKey="id"
      />
    </div>
  );
};

export default ProjectList;
