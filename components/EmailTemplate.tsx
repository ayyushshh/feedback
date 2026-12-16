import {
  Body,
  Button,
  Column,
  Container,
  Head,
  Heading,
  Html,
  Img,
  Link,
  Preview,
  Row,
  Section,
  Tailwind,
  Text,
} from '@react-email/components';
import { barebonesBoxedTailwindConfig } from '@/theme';
import { BarebonesFonts } from '@/components/theme-fonts';

interface ConfirmEmailProps {
  username?: string;
  otp?: string;
  confirmUrl?: string;
}

const ConfirmEmail = ({
  username = 'alex@example.com',
  otp = '482-910',
  confirmUrl = 'https://example.com/confirm',
}: ConfirmEmailProps) => (
  <Tailwind config={barebonesBoxedTailwindConfig}>
    <Html>
      <Head>
        <BarebonesFonts />
      </Head>

      <Body className="bg-bg-2 m-0 text-center font-sans">
        <Preview>Verify your account</Preview>
        <Container className="mobile:mt-0 mx-auto mt-8 w-full max-w-[640px]">
          <Section className="bg-bg mobile:px-2 px-6 py-4">
            {/* Header */}
            <Section className="mb-3 px-6">
              <Row>
                <Column className="py-[7px] text-right align-middle">
                  <Text className="font-13 text-fg-3 m-0 font-sans">
                    {username}
                  </Text>
                </Column>
              </Row>
            </Section>

            {/* Main Content Box */}
            <Section className="bg-bg-2 mobile:px-6 mobile:py-12 rounded-[8px] px-[40px] py-[64px] text-center">
              <Heading as="h1" className="font-28 text-fg m-0 mb-3 font-sans">
                We&apos;re almost there!
              </Heading>

              <Text className="font-16 text-fg-2 mx-auto mt-0 mb-6 max-w-[380px] font-sans">
                Thank you for creating your account with Barebones. Use the verification code below to complete your registration.
              </Text>

              {/* OTP Display Box */}
              <Section className="bg-bg my-6 rounded-md py-4 text-center">
                <Text className="text-2xl font-bold tracking-widest text-fg m-0 font-mono">
                  {otp}
                </Text>
              </Section>

              {/* Confirmation Button */}
              <Section className="mb-6 text-center">
                <Button
                  href={confirmUrl}
                  className="bg-fg font-16 text-fg-inverted inline-block rounded-lg px-7 py-4 text-center font-sans leading-6"
                >
                  Confirm email
                </Button>
              </Section>

              <Text className="font-13 text-fg-3 mx-auto mt-8 mb-0 max-w-[400px] font-sans">
                If you didn&apos;t request this, please ignore this email.
              </Text>
            </Section>
          </Section>
        </Container>
      </Body>
    </Html>
  </Tailwind>
);

export default ConfirmEmail;