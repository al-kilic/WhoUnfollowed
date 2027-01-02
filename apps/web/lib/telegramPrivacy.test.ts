import { describe, expect, it } from 'vitest';
import { countryLabel, maskEmail, redactEmails, shortId, textPointer } from './telegramPrivacy';
import { countryFromTimeZone } from './timeZoneCountry';

describe('maskEmail', () => {
  it('keeps big shared domains and masks the rest', () => {
    expect(maskEmail('alan@gmail.com')).toBe('a•••@gmail.com');
    expect(maskEmail('alan@sonmez.co')).toBe('a•••@s•••.co');
    expect(maskEmail('x@mail.example.co.uk')).toBe('x•••@m•••.uk');
    expect(maskEmail('broken')).toBe('•••');
  });
});

describe('redactEmails', () => {
  it('masks emails glued together and leaves text without one alone', () => {
    expect(redactEmails('a@b.co%cd@gmail.com')).not.toContain('cd@');
    expect(redactEmails('100% off, a.b-c x@nodot')).toBe('100% off, a.b-c x@nodot');
  });

  it('stays fast on a long run without an email', () => {
    const run = '%'.repeat(200_000);
    const start = performance.now();
    expect(redactEmails(run)).toBe(run);
    expect(performance.now() - start).toBeLessThan(1000);
  });

  it('masks every address in a message, escaped or not', () => {
    expect(redactEmails('From: Jane &lt;jane.doe+ig@gmail.com&gt; and bob@acme.io'))
      .toBe('From: Jane &lt;j•••@gmail.com&gt; and b•••@a•••.io');
    expect(redactEmails('Amount: $9.99')).toBe('Amount: $9.99');
  });
});

describe('helpers', () => {
  it('formats ids, countries and text pointers', () => {
    expect(shortId('7f3a2b1c-0000-4000-8000-000000000000')).toBe('#7f3a2b');
    expect(shortId(null)).toBe('');
    expect(countryLabel('de')).toBe('🇩🇪 Germany');
    expect(countryLabel('nope')).toBeNull();
    expect(textPointer('  hi  ', 'admin')).toBe('2 characters, read it in admin');
    expect(textPointer('', 'admin')).toBeNull();
  });

  it('maps time zones to countries', () => {
    expect(countryFromTimeZone('Europe/Berlin')).toBe('DE');
    expect(countryFromTimeZone('Asia/Calcutta')).toBe('IN');
    expect(countryFromTimeZone('UTC')).toBeNull();
  });
});
