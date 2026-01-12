import React, { useState, useEffect } from 'react';
import { Form, Input, InputNumber, Button, Card, message, Space } from 'antd';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { bidService } from '../services/bidService';
import { projectService } from '../services/projectService';
import { Project } from '../types';
import { useAuth } from '../context/AuthContext';
import { UserRole } from '../types';
import FileUpload from '../components/FileUpload';

const BidCreate: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [project, setProject] = useState<Project | null>(null);
  const [searchParams] = useSearchParams();
  const projectId = searchParams.get('projectId');
  const navigate = useNavigate();
  const { hasRole } = useAuth();

  useEffect(() => {
    if (projectId) {
      loadProject();
    }
  }, [projectId]);

  const loadProject = async () => {
    if (!projectId) return;
    try {
      const data = await projectService.getProject(parseInt(projectId));
      setProject(data);
    } catch (error: any) {
      message.error(error.response?.data?.error || '加载项目失败');
      navigate('/bids');
    }
  };

  const onFinish = async (values: any) => {
    if (!projectId) {
      message.error('缺少项目ID');
      return;
    }

    setLoading(true);
    try {
      console.log('[BidCreate] Submitting bid with values:', values);
      await bidService.createBid({
        projectId: parseInt(projectId),
        price: typeof values.price === 'number' ? values.price : parseFloat(values.price),
        contactInfo: values.contactInfo,
        techScope: values.techScope,
        fileUrls: values.fileUrls || [],
      });
      message.success('投标提交成功');
      navigate('/bids/my');
    } catch (error: any) {
      console.error('[BidCreate] Error submitting bid:', error);
      const errorMessage = error.response?.data?.error || error.message || '提交投标失败';
      
      // Show error message
      message.error(errorMessage);
      
      // If it's a duplicate bid error, navigate to my bids page
      if (errorMessage.includes('已经投过标')) {
        setTimeout(() => {
          navigate('/bids/my');
        }, 2000);
      }
      // Don't navigate on other errors, let user see the error message
    } finally {
      setLoading(false);
    }
  };

  if (!hasRole(UserRole.BIDDER)) {
    return (
      <div style={{ padding: '24px', textAlign: 'center' }}>
        <div>您没有投标方权限</div>
      </div>
    );
  }

  return (
    <div style={{ padding: '24px', maxWidth: '800px', margin: '0 auto' }}>
      <Card title={project ? `投标：${project.title}` : '创建投标'}>
        {project && (
          <div style={{ marginBottom: '24px', padding: '16px', background: '#f5f5f5', borderRadius: '4px' }}>
            <p><strong>项目描述：</strong>{project.description}</p>
            <p><strong>预算范围：</strong>{project.budgetRange}</p>
            <p><strong>截止时间：</strong>{new Date(project.deadline).toLocaleString()}</p>
          </div>
        )}
        <Form
          name="bid"
          onFinish={onFinish}
          layout="vertical"
          autoComplete="off"
        >
          <Form.Item
            label="报价"
            name="price"
            rules={[
              { required: true, message: '请输入报价' },
              { type: 'number', min: 0, message: '报价必须大于0' },
            ]}
          >
            <InputNumber
              prefix="¥"
              style={{ width: '100%' }}
              placeholder="请输入报价"
            />
          </Form.Item>

          <Form.Item
            label="联系方式"
            name="contactInfo"
            rules={[{ required: true, message: '请输入联系方式' }]}
          >
            <Input.TextArea rows={3} placeholder="电话、邮箱等联系方式" />
          </Form.Item>

          <Form.Item
            label="技术范围"
            name="techScope"
            rules={[{ required: true, message: '请输入技术范围' }]}
          >
            <Input.TextArea rows={6} placeholder="详细描述您的技术能力和解决方案" />
          </Form.Item>

          <Form.Item
            label="附件"
            name="fileUrls"
          >
            <FileUpload maxCount={5} />
          </Form.Item>

          <Form.Item>
            <Space>
              <Button type="primary" htmlType="submit" loading={loading}>
                提交投标
              </Button>
              <Button onClick={() => navigate('/bids')}>
                取消
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Card>
    </div>
  );
};

export default BidCreate;
