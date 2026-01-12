import React, { useState } from 'react';
import { Upload, Button, message, List } from 'antd';
import { UploadOutlined, DeleteOutlined } from '@ant-design/icons';
import type { UploadFile, UploadProps } from 'antd/es/upload/interface';
import api from '../utils/api';

interface FileUploadProps {
  value?: string[];
  onChange?: (fileUrls: string[]) => void;
  maxCount?: number;
}

const FileUpload: React.FC<FileUploadProps> = ({
  value = [],
  onChange,
  maxCount = 10,
}) => {
  const [fileList, setFileList] = useState<UploadFile[]>([]);
  const [uploading, setUploading] = useState(false);

  const handleUpload = async (file: File) => {
    setUploading(true);
    const formData = new FormData();
    formData.append('file', file);

    try {
      const response = await api.post('/upload/single', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      const newFileUrl = response.data.fileUrl;
      const newFileUrls = [...value, newFileUrl];
      onChange?.(newFileUrls);

      message.success('文件上传成功');
      return false; // 阻止默认上传行为
    } catch (error: any) {
      message.error(error.response?.data?.error || '文件上传失败');
      return false;
    } finally {
      setUploading(false);
    }
  };

  const handleRemove = (fileUrl: string) => {
    const newFileUrls = value.filter((url) => url !== fileUrl);
    onChange?.(newFileUrls);
  };

  const uploadProps: UploadProps = {
    beforeUpload: handleUpload,
    maxCount,
    showUploadList: false,
    disabled: uploading,
  };

  return (
    <div>
      <Upload {...uploadProps}>
        <Button icon={<UploadOutlined />} loading={uploading} disabled={value.length >= maxCount}>
          上传文件
        </Button>
      </Upload>
      {value.length > 0 && (
        <List
          style={{ marginTop: 16 }}
          size="small"
          dataSource={value}
          renderItem={(item) => (
            <List.Item
              actions={[
                <Button
                  type="link"
                  danger
                  icon={<DeleteOutlined />}
                  onClick={() => handleRemove(item)}
                >
                  删除
                </Button>,
              ]}
            >
              <a href={item} target="_blank" rel="noopener noreferrer">
                {item.split('/').pop()}
              </a>
            </List.Item>
          )}
        />
      )}
    </div>
  );
};

export default FileUpload;
