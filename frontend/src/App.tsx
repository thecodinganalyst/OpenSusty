import { Refine } from "@refinedev/core";
import { ConfigProvider, Layout, Typography, Alert, Card } from "antd";
export function App() {
  return <ConfigProvider theme={{ token: { colorPrimary: "#0f766e", borderRadius: 8 } }}>
    <Refine>
      <Layout style={{ minHeight: "100vh" }}>
        <Layout.Header style={{ background: "#fff", paddingInline: 24 }}>
          <Typography.Title level={3} style={{ color: "#0f766e", margin: "16px 0" }}>OpenSusty</Typography.Title>
        </Layout.Header>
        <Layout.Content style={{ padding: 24, maxWidth: 960, width: "100%", margin: "0 auto" }}>
          <Typography.Title level={2}>Sustainability reporting</Typography.Title>
          <Alert type="info" showIcon message="Development foundation" description="Identity integration and reporting features are not yet available." />
          <Card style={{ marginTop: 24 }} title="Getting started">
            <Typography.Paragraph>OpenSusty will guide organisations through sustainability data collection, validation and reporting.</Typography.Paragraph>
          </Card>
        </Layout.Content>
      </Layout>
    </Refine>
  </ConfigProvider>;
}
