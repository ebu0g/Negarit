const { generateOTP } = require('../src/utils/otpGenerator');

describe('OTP generator', () => {
  test('generates a 6-digit numeric OTP by default', () => {
    const otp = generateOTP();
    expect(typeof otp).toBe('string');
    expect(otp.length).toBe(6);
    expect(/^\d{6}$/.test(otp)).toBeTruthy();
  });

  test('generates correct digits count when passed', () => {
    const otp4 = generateOTP(4);
    expect(otp4.length).toBe(4);
    expect(/^\d{4}$/.test(otp4)).toBeTruthy();
  });
});
