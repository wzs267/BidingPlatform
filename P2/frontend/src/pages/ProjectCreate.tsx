import React, { useState, useEffect } from 'react';
import { Form, Input, Button, Card, DatePicker, message, Space } from 'antd';
import { useNavigate } from 'react-router-dom';
import { projectService } from '../services/projectService';
import { useAuth } from '../context/AuthContext';
import { UserRole } from '../types';
import dayjs from 'dayjs';

const ProjectCreate: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { hasRole } = useAuth();

  useEffect(() => {
    if (!hasRole(UserRole.PUBLISHER)) {
      message.error('您没有发布方权限，无法创建项目');
      navigate('/');
    }
  }, [hasRole, navigate]);

  const onFinish = async (values: any) => {
    if (!hasRole(UserRole.PUBLISHER)) {
      message.error('您没有发布方权限');
      return;
    }

    setLoading(true);
    try {
      console.log('[ProjectCreate] Creating project with data:', {
        title: values.title,
        description: values.description,
        budgetRange: values.budgetRange,
        deadline: values.deadline.format('YYYY-MM-DD HH:mm:ss'),
      });

      const project = await projectService.createProject({
        title: values.title,
        description: values.description,
        budgetRange: values.budgetRange,
        deadline: values.deadline.format('YYYY-MM-DD HH:mm:ss'),
      });

      console.log('[ProjectCreate] Project created successfully:', project);
      message.success('项目创建成功');
      navigate('/projects');
    } catch (error: any) {
      console.error('[ProjectCreate] Error creating project:', error);
      const errorMessage = error.response?.data?.error || error.message || '创建项目失败';
      message.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  if (!hasRole(UserRole.PUBLISHER)) {
    return (
      <div style={{ padding: '24px', textAlign: 'center' }}>
        <div>您没有发布方权限，无法创建项目</div>
      </div>
    );
  }

  return (
    <div style={{ padding: '24px', maxWidth: '800px', margin: '0 auto' }}>
      <Card title="创建项目">
        <Form
          name="project"
          onFinish={onFinish}
          layout="vertical"
          autoComplete="off"
        >
          <Form.Item
            label="项目标题"
            name="title"
            rules={[{ required: true, message: '请输入项目标题' }]}
          >
            <Input placeholder="项目标题" />
          </Form.Item>

          <Form.Item
            label="项目描述"
            name="description"
            rules={[{ required: true, message: '请输入项目描述' }]}
          >
            <Input.TextArea rows={6} placeholder="详细描述项目需求" />
          </Form.Item>

          <Form.Item
            label="预算范围"
            name="budgetRange"
            rules={[{ required: true, message: '请输入预算范围' }]}
          >
            <Input placeholder="例如：5000-10000元" />
          </Form.Item>

          <Form.Item
            label="截止时间"
            name="deadline"
            rules={[{ required: true, message: '请选择截止时间' }]}
          >
            <DatePicker
              showTime
              format="YYYY-MM-DD HH:mm"
              style={{ width: '100%' }}
              disabledDate={(current) => current && current < dayjs().startOf('day')}
            />
          </Form.Item>

          <Form.Item>
            <Space>
              <Button type="primary" htmlType="submit" loading={loading}>
                创建
              </Button>
              <Button onClick={() => navigate('/projects')}>
                取消
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Card>
    </div>
  );
};

export default ProjectCreate;
