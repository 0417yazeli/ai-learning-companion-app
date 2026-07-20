import { render } from '@testing-library/react-native';

import { TrainingStudyView } from '../PrimaryTabsScreen';

describe('TrainingStudyView', () => {
  it('keeps the other training modules rendered', async () => {
    const { getByText, getByTestId } = await render(<TrainingStudyView />);

    expect(getByTestId('training-card-sprint')).toBeTruthy();
    expect(getByTestId('training-card-summary')).toBeTruthy();
    expect(getByText('翻开第一页，点亮新世界！')).toBeTruthy();
    expect(getByText('好友学习记录')).toBeTruthy();
  });
});
