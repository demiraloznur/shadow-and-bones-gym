import { describe, expect, it } from 'vitest';
import { validateMembership, validateTrialForm } from '../src/ui/validation.js';

const valid = { name: 'Ayşe Yılmaz', phone: '0532 123 45 67', program: 'temel', consent: true };
const PHONE_FORMAT = 'Telefon numarası 05XX XXX XX XX biçiminde olmalı';

describe('validateTrialForm', () => {
  it('geçerli formda hata vermez', () => {
    expect(validateTrialForm(valid)).toEqual({});
  });

  it.each(['+90 532 123 45 67', '5321234567', '(0532) 123-45-67', '0532.123.45.67'])(
    'cep numarasını farklı yazımlarla kabul eder: %s',
    (phone) => {
      expect(validateTrialForm({ ...valid, phone })).toEqual({});
    },
  );

  it.each(['', '   '])('boş telefonu eksik sayar: "%s"', (phone) => {
    expect(validateTrialForm({ ...valid, phone }).phone).toBe('Telefon numarası eksik');
  });

  it.each(['0212 123 45 67', '0532 123 45 6', '0532 123 45 678', 'telefonum yok', 'abc5321234567', '0532 123 45 67 ev', '0532/123/45/67'])(
    'cep numarası olmayanı reddeder: %s',
    (phone) => {
      expect(validateTrialForm({ ...valid, phone }).phone).toBe(PHONE_FORMAT);
    },
  );

  it('yalnızca boşluk yazılmış adı eksik sayar', () => {
    expect(validateTrialForm({ ...valid, name: '   ' }).name).toBe('Ad soyad eksik');
  });

  it('program seçilmemişse hata verir', () => {
    expect(validateTrialForm({ ...valid, program: '' }).program).toBe('Program seçmelisin');
  });

  it('onay kutusu işaretlenmemişse hata verir', () => {
    expect(validateTrialForm({ ...valid, consent: false }).consent).toBe(
      'Aydınlatma metnini okuduğunu işaretlemelisin',
    );
  });

  it('boş formda bütün hataları birlikte verir', () => {
    const errors = validateTrialForm({ name: '', phone: '', program: 'temel', consent: false });
    expect(Object.keys(errors)).toEqual(['name', 'phone', 'consent']);
  });
});

describe('validateMembership', () => {
  const days = ['2026-12-30', '2026-12-31', '2027-01-01'];
  const member = { name: 'Ayşe Yılmaz', phone: '0532 123 45 67', start: '2027-01-01', consent: true };

  it('geçerli bilgilerde hata vermez', () => {
    expect(validateMembership(member, days)).toEqual({});
  });

  it.each(['', '2026-12-29', '2027-01-02'])('listede olmayan başlangıç gününü reddeder: "%s"', (start) => {
    expect(validateMembership({ ...member, start }, days)).toEqual({ start: 'Başlangıç günü seçmelisin' });
  });

  it('ad, telefon ve onayda deneme formunun kurallarını kullanır', () => {
    const empty = { name: ' ', phone: '0212 123 45 67', consent: false };
    const { program, ...contact } = validateTrialForm({ ...empty, program: 'temel' });
    expect(validateMembership({ ...member, ...empty }, days)).toEqual(contact);
    expect(Object.keys(contact)).toEqual(['name', 'phone', 'consent']);
  });
});
