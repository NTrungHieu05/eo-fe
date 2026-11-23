import ExamFullTest from '@containers/ExamFullTest';
import MainLayout from '@ui/MainLayout';

const PracticeTestPage = () => {
  return (
    <MainLayout className={'exam-page'}>
      <ExamFullTest />
    </MainLayout>
  );
};

export default PracticeTestPage;
