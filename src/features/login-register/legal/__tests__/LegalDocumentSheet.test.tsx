import { cleanup, fireEvent, render, waitFor } from '@testing-library/react-native';

import { LegalDocumentSheet } from '../LegalDocumentSheet';
import { userAgreementContent } from '../userAgreementContent';
import { privacyPolicyContent } from '../privacyPolicyContent';

describe('LegalDocumentSheet', () => {
  afterEach(async () => {
    await cleanup();
  });

  it('does not render content when visible is false', async () => {
    const { queryByText } = await render(
      <LegalDocumentSheet
        visible={false}
        title="用户协议"
        sections={userAgreementContent}
        onClose={() => undefined}
      />,
    );

    // Modal 在 visible=false 时不挂载子节点
    expect(queryByText('用户协议')).toBeNull();
  });

  it('renders the user agreement document with all sections and the agree button', async () => {
    const { getByText, getAllByText } = await render(
      <LegalDocumentSheet
        visible={true}
        title="用户协议"
        sections={userAgreementContent}
        onClose={() => undefined}
      />,
    );

    await waitFor(() => {
      // 标题与正文里都有"用户协议"，所以用 getAllByText 验证
      expect(getAllByText('用户协议').length).toBeGreaterThan(0);
      // 第一章标题
      expect(getByText('01  一、协议范围与接受')).toBeTruthy();
      // 关键正文片段
      expect(getByText(userAgreementContent[0].paragraphs[0])).toBeTruthy();
      // 同意按钮
      expect(getByText('我已阅读并同意')).toBeTruthy();
    });

    // 验证节数：用户协议共 10 节
    expect(getByText('10  十、联系我们')).toBeTruthy();
  });

  it('renders the privacy policy document with the effective date and all sections', async () => {
    const { getByText, getAllByText } = await render(
      <LegalDocumentSheet
        visible={true}
        title="隐私政策"
        effectiveDate="最近更新：2026 年 7 月 15 日"
        sections={privacyPolicyContent}
        onClose={() => undefined}
      />,
    );

    await waitFor(() => {
      expect(getAllByText('隐私政策').length).toBeGreaterThan(0);
      expect(getByText('最近更新：2026 年 7 月 15 日')).toBeTruthy();
      expect(getByText('01  一、导言')).toBeTruthy();
      // 隐私政策共 13 节，最后一节是"九、联系我们"
      expect(getByText('13  九、联系我们')).toBeTruthy();
      // 正文片段：导言第二段
      expect(getByText(privacyPolicyContent[0].paragraphs[1])).toBeTruthy();
    });
  });

  it('triggers onClose when the close button is pressed', async () => {
    const onClose = jest.fn();
    const { getByRole } = await render(
      <LegalDocumentSheet
        visible={true}
        title="用户协议"
        sections={userAgreementContent}
        onClose={onClose}
      />,
    );

    await waitFor(() => {
      expect(getByRole('button', { name: '关闭并返回' })).toBeTruthy();
    });

    fireEvent.press(getByRole('button', { name: '关闭并返回' }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('triggers onClose when the agree button is pressed', async () => {
    const onClose = jest.fn();
    const { getByRole } = await render(
      <LegalDocumentSheet
        visible={true}
        title="隐私政策"
        sections={privacyPolicyContent}
        onClose={onClose}
      />,
    );

    await waitFor(() => {
      expect(getByRole('button', { name: '我已阅读并同意' })).toBeTruthy();
    });

    fireEvent.press(getByRole('button', { name: '我已阅读并同意' }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
