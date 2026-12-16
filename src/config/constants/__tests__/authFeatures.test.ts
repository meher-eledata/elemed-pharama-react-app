import { IDLE_LOGOUT_ENABLED, IDLE_LOGOUT_MINUTES, isOtpPreview } from '../authFeatures';

describe('authFeatures', () => {
  it('ships idle logout switched off, at 15 minutes', () => {
    expect(IDLE_LOGOUT_ENABLED).toBe(false);
    expect(IDLE_LOGOUT_MINUTES).toBe(15);
  });

  it.each(['localhost', '127.0.0.1', 'dev.elemed.co'])('shows the OTP preview on %s', (host) => {
    expect(isOtpPreview(host)).toBe(true);
  });

  it.each(['qa.elemed.co', 'elemed.co', 'www.elemed.co', 'dev.elemed.co.evil.com'])('hides it on %s', (host) => {
    expect(isOtpPreview(host)).toBe(false);
  });

  it('reads the current hostname by default (jsdom: localhost)', () => {
    expect(isOtpPreview()).toBe(true);
  });
});
