import { CloseCircleOutlined, FormOutlined, PlusOutlined } from '@ant-design/icons';
import { getListExamAdmin, getListTopicAdmin, putDeleteExam } from '@api';
import { useLoading, useTablePagination } from '@hooks';
import { formatName, Message, matchesSearch } from '@utils';
import { Button, Modal, Spin, Table } from 'antd';
import Column from 'antd/lib/table/Column';
import React, { useEffect, useMemo, useState } from 'react';
import AdminToolbar from '@ui/AdminToolbar';
import CreatedForm from './created-form';
import { PageWrapper } from './index.style';

const CMSExam: React.FC = () => {
  const [{ isLoading }, { start, stop }] = useLoading();
  const [dataList, setDataList] = useState<any[]>([]);
  const [keyword, setKeyword] = useState<string>('');
  const [topics, setTopics] = useState<any[]>([]);
  const [showModal, setShowModal] = useState<boolean>(false);
  const [showModalConfirm, setShowModalConfirm] = useState<boolean>(false);
  const [selectedRow, setSelectedRow] = useState<any>(undefined);

  const filteredList = useMemo(
    () =>
      (dataList || []).filter((item) =>
        matchesSearch(
          keyword,
          item?.name,
          item?.id,
          item?.practiceTest ? 'Thi thử Nhiều Part' : 'Luyện Part',
          topics.find((topic) => topic.id === item?.topicId)?.name
        )
      ),
    [dataList, keyword, topics]
  );
  const { pagination, setPage } = useTablePagination(filteredList.length, 'đề');
  const onKeywordChange = (value: string) => {
    setKeyword(value);
    setPage(1);
  };

  const fetchDataList = async () => {
    start();
    try {
      const resp: any = await getListExamAdmin();
      const error = resp.data.error;
      const respData = resp.data?.responseData;
      if (error) {
        stop();
        Message.error(error?.message ?? 'Có lỗi, thử lại');
      } else {
        setDataList(respData.exams);
      }
    } catch (err) {
      console.log('onSubmit-error :>> ', err.toString());
    } finally {
      stop();
    }
  };

  useEffect(() => {
    fetchDataList();
    const loadTopics = async () => {
      try {
        const resp: any = await getListTopicAdmin();
        if (!resp.data.error) {
          setTopics(resp.data?.responseData?.topics || []);
        }
      } catch (err) {
        console.log('loadTopics-error :>> ', err.toString());
      }
    };
    loadTopics();
  }, []);

  const onDeleteRecord = async (record) => {
    start();
    try {
      onCancelConfirm();
      const params = {
        ids: [record.id],
      };

      const resp: any = await putDeleteExam(params);
      const error = resp.data.error;
      if (error) {
        stop();
        Message.error(error?.message ?? 'Có lỗi, thử lại');
      } else {
        Message.success('Đã lưu');
        fetchDataList();
      }
    } catch (err) {
      console.log('onSubmit-error :>> ', err.toString());
    } finally {
      stop();
    }
  };
  const onClickDelete = (record) => {
    setShowModalConfirm(true);
    setSelectedRow(record);
  };

  const onClickEdit = (record) => {
    setShowModal(true);
    setSelectedRow(record);
  };

  const onCancelConfirm = () => {
    setShowModalConfirm(false);
    setSelectedRow(undefined);
  };

  const onCloseCreatedForm = () => {
    setShowModal(false);
    fetchDataList();
    setSelectedRow(undefined);
  };

  return (
    <PageWrapper>
      <AdminToolbar
        title="Quản lý đề"
        keyword={keyword}
        onKeywordChange={onKeywordChange}
        placeholder="Tìm đề theo tên, ID, Part, loại đề..."
        resultCount={filteredList.length}
      >
        <Button onClick={() => setShowModal(true)} className="btn-add">
          <PlusOutlined /> Thêm đề
        </Button>
      </AdminToolbar>
      <Table
        scroll={{ x: 960 }}
        dataSource={filteredList}
        pagination={pagination}
        rowKey={(obj) => obj.id}
        // onChange={onTableChange}
        // loading={isLoading}
        loading={{ indicator: <Spin />, spinning: isLoading }}
        // scroll={{
        //   y: !isEmpty(mediaList) && hasMore ? window.innerHeight - 280 : window.innerHeight - 240,
        // }}
      >
        <Column
          title="Thao tác"
          key="action"
          dataIndex=""
          width="6rem"
          render={(record) => (
            <div className="cursor-pointer">
              <CloseCircleOutlined
                className="mr-3"
                alt="Xóa"
                onClick={() => onClickDelete(record)}
              />
              <FormOutlined alt="Sửa" onClick={() => onClickEdit(record)} />
            </div>
          )}
        />
        <Column
          title="ID"
          key="id"
          className="column-id"
          width="6rem"
          render={(record) => <div>{record?.id}</div>}
        />
        <Column
          title="Tên đề"
          key="name"
          dataIndex=""
          className="column-name"
          render={(record) => <div>{formatName(record?.name)}</div>}
        />
        <Column
          title="Loại"
          key="kind"
          render={(record) => (
            <div className="text-nowrap">{record?.practiceTest ? 'Thi thử' : 'Luyện Part'}</div>
          )}
        />
        <Column
          title="Part"
          key="topic"
          render={(record) => (
            <div className="text-nowrap">
              {record?.practiceTest
                ? 'Nhiều Part'
                : formatName(topics.find((topic) => topic.id === record?.topicId)?.name) || record?.topicId || '—'}
            </div>
          )}
        />
        <Column
          title="Số câu"
          key="question-count"
          dataIndex=""
          className="column-name"
          render={(record) => <div>{record?.questionCount ?? record?.questionIds?.length ?? 0}</div>}
        />
        <Column
          title="Thời gian"
          key="duration"
          dataIndex=""
          className="column-name"
          render={(record) => (
            <div>{record?.durationMinutes ? `${record.durationMinutes} phút` : 'Chưa đặt'}</div>
          )}
        />
      </Table>
      <Modal
        width={755}
        bodyStyle={{ height: 'max-content' }}
        title={selectedRow ? 'Sửa đề' : 'Thêm đề'}
        maskClosable={false}
        visible={showModal}
        onCancel={onCloseCreatedForm}
        destroyOnClose
        footer={null}
        className="edit-profile-modal"
      >
        <CreatedForm formData={selectedRow} onClose={onCloseCreatedForm} />
      </Modal>
      <Modal
        width={450}
        bodyStyle={{ height: 'max-content' }}
        title={'Xác nhận xóa'}
        okText="Xóa"
        okButtonProps={{ danger: true }}
        maskClosable={false}
        visible={showModalConfirm}
        onCancel={onCancelConfirm}
        onOk={() => onDeleteRecord(selectedRow)}
        destroyOnClose
        className="edit-profile-modal"
      >
        Bạn có chắc chắn không?
      </Modal>
    </PageWrapper>
  );
};

export default CMSExam;
