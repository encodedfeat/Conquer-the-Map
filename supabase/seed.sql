-- =============================================================================
-- Conquer the Map — Complete Supabase Seed Data (Day 0 through Day 14 + Schedule)
-- 1. Run supabase/schema.sql first in your Supabase SQL Editor.
-- 2. Run this file (supabase/seed.sql) to populate all countries, matches, and history.
-- =============================================================================

BEGIN;

-- 1. Insert all 172 countries (self-owned initially to satisfy FK constraints)
INSERT INTO countries (id, name, flag_emoji, current_owner, status, color) VALUES
  ('AF', 'Afghanistan', '🇦🇫', 'AF', 'alive', '#F48FB1'),
  ('AL', 'Albania', '🇦🇱', 'AL', 'alive', '#F06292'),
  ('DZ', 'Algeria', '🇩🇿', 'DZ', 'alive', '#F396B0'),
  ('AO', 'Angola', '🇦🇴', 'AO', 'alive', '#F8BBD0'),
  ('AR', 'Argentina', '🇦🇷', 'AR', 'alive', '#F59DB5'),
  ('AM', 'Armenia', '🇦🇲', 'AM', 'alive', '#FF9EAA'),
  ('AU', 'Australia', '🇦🇺', 'AU', 'alive', '#E97698'),
  ('AT', 'Austria', '🇦🇹', 'AT', 'alive', '#F5A3B7'),
  ('AZ', 'Azerbaijan', '🇦🇿', 'AZ', 'alive', '#FF758C'),
  ('BS', 'Bahamas', '🇧🇸', 'BS', 'alive', '#E88CA5'),
  ('BD', 'Bangladesh', '🇧🇩', 'BD', 'alive', '#F9B4C4'),
  ('BY', 'Belarus', '🇧🇾', 'BY', 'alive', '#D96B8A'),
  ('BE', 'Belgium', '🇧🇪', 'BE', 'alive', '#F29CB0'),
  ('BZ', 'Belize', '🇧🇿', 'BZ', 'alive', '#EA7D9B'),
  ('BJ', 'Benin', '🇧🇯', 'BJ', 'alive', '#FFB3C1'),
  ('BT', 'Bhutan', '🇧🇹', 'BT', 'alive', '#DF7490'),
  ('BO', 'Bolivia', '🇧🇴', 'BO', 'alive', '#F6A8BA'),
  ('BA', 'Bosnia & Herzegovina', '🇧🇦', 'BA', 'alive', '#E46A8E'),
  ('BW', 'Botswana', '🇧🇼', 'BW', 'alive', '#FBC4D0'),
  ('BR', 'Brazil', '🇧🇷', 'BR', 'alive', '#E86A8D'),
  ('BN', 'Brunei', '🇧🇳', 'BN', 'alive', '#F48FB1'),
  ('BG', 'Bulgaria', '🇧🇬', 'BG', 'alive', '#F06292'),
  ('BF', 'Burkina Faso', '🇧🇫', 'BF', 'alive', '#FF8A9E'),
  ('BI', 'Burundi', '🇧🇮', 'BI', 'alive', '#F8BBD0'),
  ('KH', 'Cambodia', '🇰🇭', 'KH', 'alive', '#EC708B'),
  ('CM', 'Cameroon', '🇨🇲', 'CM', 'alive', '#FF9EAA'),
  ('CA', 'Canada', '🇨🇦', 'CA', 'alive', '#F8B4C6'),
  ('CF', 'Central African Republic', '🇨🇫', 'CF', 'alive', '#F5A3B7'),
  ('TD', 'Chad', '🇹🇩', 'TD', 'alive', '#FF758C'),
  ('CL', 'Chile', '🇨🇱', 'CL', 'alive', '#E88CA5'),
  ('CN', 'China', '🇨🇳', 'CN', 'alive', '#F695AF'),
  ('CO', 'Colombia', '🇨🇴', 'CO', 'alive', '#D96B8A'),
  ('CG', 'Congo', '🇨🇬', 'CG', 'alive', '#F29CB0'),
  ('CD', 'DR Congo', '🇨🇩', 'CD', 'alive', '#EA7D9B'),
  ('CR', 'Costa Rica', '🇨🇷', 'CR', 'alive', '#FFB3C1'),
  ('CI', 'Côte d''Ivoire', '🇨🇮', 'CI', 'alive', '#DF7490'),
  ('HR', 'Croatia', '🇭🇷', 'HR', 'alive', '#F6A8BA'),
  ('CU', 'Cuba', '🇨🇺', 'CU', 'alive', '#E46A8E'),
  ('CY', 'Cyprus', '🇨🇾', 'CY', 'alive', '#FBC4D0'),
  ('CZ', 'Czechia', '🇨🇿', 'CZ', 'alive', '#EC839E'),
  ('DK', 'Denmark', '🇩🇰', 'DK', 'alive', '#F48FB1'),
  ('DJ', 'Djibouti', '🇩🇯', 'DJ', 'alive', '#F06292'),
  ('DO', 'Dominican Republic', '🇩🇴', 'DO', 'alive', '#FF8A9E'),
  ('EC', 'Ecuador', '🇪🇨', 'EC', 'alive', '#F8BBD0'),
  ('EG', 'Egypt', '🇪🇬', 'EG', 'alive', '#EB7B9B'),
  ('SV', 'El Salvador', '🇸🇻', 'SV', 'alive', '#FF9EAA'),
  ('GQ', 'Equatorial Guinea', '🇬🇶', 'GQ', 'alive', '#E57399'),
  ('ER', 'Eritrea', '🇪🇷', 'ER', 'alive', '#F5A3B7'),
  ('EE', 'Estonia', '🇪🇪', 'EE', 'alive', '#FF758C'),
  ('SZ', 'Eswatini', '🇸🇿', 'SZ', 'alive', '#E88CA5'),
  ('ET', 'Ethiopia', '🇪🇹', 'ET', 'alive', '#F9B4C4'),
  ('FK', 'Falkland Islands', '🇫🇰', 'FK', 'alive', '#D96B8A'),
  ('FJ', 'Fiji', '🇫🇯', 'FJ', 'alive', '#F29CB0'),
  ('FI', 'Finland', '🇫🇮', 'FI', 'alive', '#EA7D9B'),
  ('FR', 'France', '🇫🇷', 'FR', 'alive', '#F7A6BC'),
  ('GA', 'Gabon', '🇬🇦', 'GA', 'alive', '#DF7490'),
  ('GM', 'Gambia', '🇬🇲', 'GM', 'alive', '#F6A8BA'),
  ('GE', 'Georgia', '🇬🇪', 'GE', 'alive', '#E46A8E'),
  ('DE', 'Germany', '🇩🇪', 'DE', 'alive', '#E46E93'),
  ('GH', 'Ghana', '🇬🇭', 'GH', 'alive', '#EC839E'),
  ('GR', 'Greece', '🇬🇷', 'GR', 'alive', '#F489A8'),
  ('GL', 'Greenland', '🇬🇱', 'GL', 'alive', '#F06292'),
  ('GT', 'Guatemala', '🇬🇹', 'GT', 'alive', '#FF8A9E'),
  ('GN', 'Guinea', '🇬🇳', 'GN', 'alive', '#F8BBD0'),
  ('GW', 'Guinea-Bissau', '🇬🇼', 'GW', 'alive', '#EC708B'),
  ('GY', 'Guyana', '🇬🇾', 'GY', 'alive', '#FF9EAA'),
  ('HT', 'Haiti', '🇭🇹', 'HT', 'alive', '#E57399'),
  ('HN', 'Honduras', '🇭🇳', 'HN', 'alive', '#F5A3B7'),
  ('HU', 'Hungary', '🇭🇺', 'HU', 'alive', '#FF758C'),
  ('IS', 'Iceland', '🇮🇸', 'IS', 'alive', '#E88CA5'),
  ('IN', 'India', '🇮🇳', 'IN', 'alive', '#F0628C'),
  ('ID', 'Indonesia', '🇮🇩', 'ID', 'alive', '#D96B8A'),
  ('IR', 'Iran', '🇮🇷', 'IR', 'alive', '#F29CB0'),
  ('IQ', 'Iraq', '🇮🇶', 'IQ', 'alive', '#EA7D9B'),
  ('IE', 'Ireland', '🇮🇪', 'IE', 'alive', '#FFB3C1'),
  ('IL', 'Israel', '🇮🇱', 'IL', 'alive', '#DF7490'),
  ('IT', 'Italy', '🇮🇹', 'IT', 'alive', '#F6A8BA'),
  ('JM', 'Jamaica', '🇯🇲', 'JM', 'alive', '#E46A8E'),
  ('JP', 'Japan', '🇯🇵', 'JP', 'alive', '#FF6B93'),
  ('JO', 'Jordan', '🇯🇴', 'JO', 'alive', '#EC839E'),
  ('KZ', 'Kazakhstan', '🇰🇿', 'KZ', 'alive', '#F48FB1'),
  ('KE', 'Kenya', '🇰🇪', 'KE', 'alive', '#F06292'),
  ('KP', 'North Korea', '🇰🇵', 'KP', 'alive', '#FF8A9E'),
  ('KR', 'South Korea', '🇰🇷', 'KR', 'alive', '#F9A1B9'),
  ('KW', 'Kuwait', '🇰🇼', 'KW', 'alive', '#EC708B'),
  ('KG', 'Kyrgyzstan', '🇰🇬', 'KG', 'alive', '#FF9EAA'),
  ('LA', 'Laos', '🇱🇦', 'LA', 'alive', '#E57399'),
  ('LV', 'Latvia', '🇱🇻', 'LV', 'alive', '#F5A3B7'),
  ('LB', 'Lebanon', '🇱🇧', 'LB', 'alive', '#FF758C'),
  ('LS', 'Lesotho', '🇱🇸', 'LS', 'alive', '#E88CA5'),
  ('LR', 'Liberia', '🇱🇷', 'LR', 'alive', '#F9B4C4'),
  ('LY', 'Libya', '🇱🇾', 'LY', 'alive', '#D96B8A'),
  ('LT', 'Lithuania', '🇱🇹', 'LT', 'alive', '#F29CB0'),
  ('LU', 'Luxembourg', '🇱🇺', 'LU', 'alive', '#EA7D9B'),
  ('MG', 'Madagascar', '🇲🇬', 'MG', 'alive', '#FFB3C1'),
  ('MW', 'Malawi', '🇲🇼', 'MW', 'alive', '#DF7490'),
  ('MY', 'Malaysia', '🇲🇾', 'MY', 'alive', '#F6A8BA'),
  ('ML', 'Mali', '🇲🇱', 'ML', 'alive', '#E46A8E'),
  ('MR', 'Mauritania', '🇲🇷', 'MR', 'alive', '#FBC4D0'),
  ('MX', 'Mexico', '🇲🇽', 'MX', 'alive', '#EC839E'),
  ('MD', 'Moldova', '🇲🇩', 'MD', 'alive', '#F48FB1'),
  ('MN', 'Mongolia', '🇲🇳', 'MN', 'alive', '#F06292'),
  ('ME', 'Montenegro', '🇲🇪', 'ME', 'alive', '#FF8A9E'),
  ('MA', 'Morocco', '🇲🇦', 'MA', 'alive', '#F8BBD0'),
  ('MZ', 'Mozambique', '🇲🇿', 'MZ', 'alive', '#EC708B'),
  ('MM', 'Myanmar', '🇲🇲', 'MM', 'alive', '#FF9EAA'),
  ('NA', 'Namibia', '🇳🇦', 'NA', 'alive', '#E57399'),
  ('NP', 'Nepal', '🇳🇵', 'NP', 'alive', '#F5A3B7'),
  ('NL', 'Netherlands', '🇳🇱', 'NL', 'alive', '#FF758C'),
  ('NC', 'New Caledonia', '🇳🇨', 'NC', 'alive', '#E88CA5'),
  ('NZ', 'New Zealand', '🇳🇿', 'NZ', 'alive', '#F9B4C4'),
  ('NI', 'Nicaragua', '🇳🇮', 'NI', 'alive', '#D96B8A'),
  ('NE', 'Niger', '🇳🇪', 'NE', 'alive', '#F29CB0'),
  ('NG', 'Nigeria', '🇳🇬', 'NG', 'alive', '#E67294'),
  ('MK', 'North Macedonia', '🇲🇰', 'MK', 'alive', '#FFB3C1'),
  ('NO', 'Norway', '🇳🇴', 'NO', 'alive', '#DF7490'),
  ('OM', 'Oman', '🇴🇲', 'OM', 'alive', '#F6A8BA'),
  ('PK', 'Pakistan', '🇵🇰', 'PK', 'alive', '#E57399'),
  ('PS', 'Palestine', '🇵🇸', 'PS', 'alive', '#FBC4D0'),
  ('PA', 'Panama', '🇵🇦', 'PA', 'alive', '#EC839E'),
  ('PG', 'Papua New Guinea', '🇵🇬', 'PG', 'alive', '#F48FB1'),
  ('PY', 'Paraguay', '🇵🇾', 'PY', 'alive', '#F06292'),
  ('PE', 'Peru', '🇵🇪', 'PE', 'alive', '#FF8A9E'),
  ('PH', 'Philippines', '🇵🇭', 'PH', 'alive', '#F8BBD0'),
  ('PL', 'Poland', '🇵🇱', 'PL', 'alive', '#EC708B'),
  ('PT', 'Portugal', '🇵🇹', 'PT', 'alive', '#FF9EAA'),
  ('PR', 'Puerto Rico', '🇵🇷', 'PR', 'alive', '#E57399'),
  ('QA', 'Qatar', '🇶🇦', 'QA', 'alive', '#F5A3B7'),
  ('RO', 'Romania', '🇷🇴', 'RO', 'alive', '#FF758C'),
  ('RU', 'Russia', '🇷🇺', 'RU', 'alive', '#F4A6BA'),
  ('RW', 'Rwanda', '🇷🇼', 'RW', 'alive', '#F9B4C4'),
  ('SA', 'Saudi Arabia', '🇸🇦', 'SA', 'alive', '#D96B8A'),
  ('SN', 'Senegal', '🇸🇳', 'SN', 'alive', '#F29CB0'),
  ('RS', 'Serbia', '🇷🇸', 'RS', 'alive', '#EA7D9B'),
  ('SL', 'Sierra Leone', '🇸🇱', 'SL', 'alive', '#FFB3C1'),
  ('SK', 'Slovakia', '🇸🇰', 'SK', 'alive', '#DF7490'),
  ('SI', 'Slovenia', '🇸🇮', 'SI', 'alive', '#F6A8BA'),
  ('SB', 'Solomon Islands', '🇸🇧', 'SB', 'alive', '#E46A8E'),
  ('SO', 'Somalia', '🇸🇴', 'SO', 'alive', '#FBC4D0'),
  ('ZA', 'South Africa', '🇿🇦', 'ZA', 'alive', '#EB82A0'),
  ('SS', 'South Sudan', '🇸🇸', 'SS', 'alive', '#F48FB1'),
  ('ES', 'Spain', '🇪🇸', 'ES', 'alive', '#F06292'),
  ('LK', 'Sri Lanka', '🇱🇰', 'LK', 'alive', '#FF8A9E'),
  ('SD', 'Sudan', '🇸🇩', 'SD', 'alive', '#F8BBD0'),
  ('SR', 'Suriname', '🇸🇷', 'SR', 'alive', '#EC708B'),
  ('SE', 'Sweden', '🇸🇪', 'SE', 'alive', '#FF9EAA'),
  ('CH', 'Switzerland', '🇨🇭', 'CH', 'alive', '#E57399'),
  ('SY', 'Syria', '🇸🇾', 'SY', 'alive', '#F5A3B7'),
  ('TW', 'Taiwan', '🇹🇼', 'TW', 'alive', '#FF758C'),
  ('TJ', 'Tajikistan', '🇹🇯', 'TJ', 'alive', '#E88CA5'),
  ('TZ', 'Tanzania', '🇹🇿', 'TZ', 'alive', '#F9B4C4'),
  ('TH', 'Thailand', '🇹🇭', 'TH', 'alive', '#D96B8A'),
  ('TL', 'Timor-Leste', '🇹🇱', 'TL', 'alive', '#F29CB0'),
  ('TG', 'Togo', '🇹🇬', 'TG', 'alive', '#EA7D9B'),
  ('TT', 'Trinidad & Tobago', '🇹🇹', 'TT', 'alive', '#FFB3C1'),
  ('TN', 'Tunisia', '🇹🇳', 'TN', 'alive', '#DF7490'),
  ('TR', 'Turkey', '🇹🇷', 'TR', 'alive', '#DF6B8F'),
  ('TM', 'Turkmenistan', '🇹🇲', 'TM', 'alive', '#E46A8E'),
  ('UG', 'Uganda', '🇺🇬', 'UG', 'alive', '#FBC4D0'),
  ('UA', 'Ukraine', '🇺🇦', 'UA', 'alive', '#EC839E'),
  ('AE', 'United Arab Emirates', '🇦🇪', 'AE', 'alive', '#F48FB1'),
  ('GB', 'United Kingdom', '🇬🇧', 'GB', 'alive', '#EC7397'),
  ('US', 'United States', '🇺🇸', 'US', 'alive', '#F2799B'),
  ('UY', 'Uruguay', '🇺🇾', 'UY', 'alive', '#F8BBD0'),
  ('UZ', 'Uzbekistan', '🇺🇿', 'UZ', 'alive', '#EC708B'),
  ('VU', 'Vanuatu', '🇻🇺', 'VU', 'alive', '#FF9EAA'),
  ('VE', 'Venezuela', '🇻🇪', 'VE', 'alive', '#E57399'),
  ('VN', 'Vietnam', '🇻🇳', 'VN', 'alive', '#F5A3B7'),
  ('EH', 'Western Sahara', '🇪🇭', 'EH', 'alive', '#FF758C'),
  ('YE', 'Yemen', '🇾🇪', 'YE', 'alive', '#E88CA5'),
  ('ZM', 'Zambia', '🇿🇲', 'ZM', 'alive', '#F9B4C4'),
  ('ZW', 'Zimbabwe', '🇿🇼', 'ZW', 'alive', '#D96B8A')
ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name, flag_emoji = EXCLUDED.flag_emoji, color = EXCLUDED.color;

-- 2. Apply Day 1..13 conquest ownership & eliminated statuses
UPDATE countries SET current_owner = 'PK', status = 'eliminated' WHERE id = 'AF';
UPDATE countries SET current_owner = 'GR', status = 'eliminated' WHERE id = 'AL';
UPDATE countries SET current_owner = 'TR', status = 'eliminated' WHERE id = 'AM';
UPDATE countries SET current_owner = 'DE', status = 'eliminated' WHERE id = 'AT';
UPDATE countries SET current_owner = 'TR', status = 'eliminated' WHERE id = 'AZ';
UPDATE countries SET current_owner = 'US', status = 'eliminated' WHERE id = 'BS';
UPDATE countries SET current_owner = 'IN', status = 'eliminated' WHERE id = 'BD';
UPDATE countries SET current_owner = 'RU', status = 'eliminated' WHERE id = 'BY';
UPDATE countries SET current_owner = 'FR', status = 'eliminated' WHERE id = 'BE';
UPDATE countries SET current_owner = 'US', status = 'eliminated' WHERE id = 'BZ';
UPDATE countries SET current_owner = 'NG', status = 'eliminated' WHERE id = 'BJ';
UPDATE countries SET current_owner = 'IN', status = 'eliminated' WHERE id = 'BT';
UPDATE countries SET current_owner = 'BR', status = 'eliminated' WHERE id = 'BO';
UPDATE countries SET current_owner = 'ZA', status = 'eliminated' WHERE id = 'BW';
UPDATE countries SET current_owner = 'IN', status = 'eliminated' WHERE id = 'BN';
UPDATE countries SET current_owner = 'GR', status = 'eliminated' WHERE id = 'BG';
UPDATE countries SET current_owner = 'KE', status = 'eliminated' WHERE id = 'BI';
UPDATE countries SET current_owner = 'IN', status = 'eliminated' WHERE id = 'KH';
UPDATE countries SET current_owner = 'AR', status = 'eliminated' WHERE id = 'CL';
UPDATE countries SET current_owner = 'BR', status = 'eliminated' WHERE id = 'CO';
UPDATE countries SET current_owner = 'US', status = 'eliminated' WHERE id = 'CR';
UPDATE countries SET current_owner = 'DE', status = 'eliminated' WHERE id = 'HR';
UPDATE countries SET current_owner = 'US', status = 'eliminated' WHERE id = 'CU';
UPDATE countries SET current_owner = 'TR', status = 'eliminated' WHERE id = 'CY';
UPDATE countries SET current_owner = 'DE', status = 'eliminated' WHERE id = 'CZ';
UPDATE countries SET current_owner = 'DE', status = 'eliminated' WHERE id = 'DK';
UPDATE countries SET current_owner = 'EG', status = 'eliminated' WHERE id = 'DJ';
UPDATE countries SET current_owner = 'US', status = 'eliminated' WHERE id = 'DO';
UPDATE countries SET current_owner = 'BR', status = 'eliminated' WHERE id = 'EC';
UPDATE countries SET current_owner = 'US', status = 'eliminated' WHERE id = 'SV';
UPDATE countries SET current_owner = 'EG', status = 'eliminated' WHERE id = 'ER';
UPDATE countries SET current_owner = 'SE', status = 'eliminated' WHERE id = 'EE';
UPDATE countries SET current_owner = 'ZA', status = 'eliminated' WHERE id = 'SZ';
UPDATE countries SET current_owner = 'AU', status = 'eliminated' WHERE id = 'FJ';
UPDATE countries SET current_owner = 'SE', status = 'eliminated' WHERE id = 'FI';
UPDATE countries SET current_owner = 'TR', status = 'eliminated' WHERE id = 'GE';
UPDATE countries SET current_owner = 'NG', status = 'eliminated' WHERE id = 'GH';
UPDATE countries SET current_owner = 'CA', status = 'eliminated' WHERE id = 'GL';
UPDATE countries SET current_owner = 'US', status = 'eliminated' WHERE id = 'GT';
UPDATE countries SET current_owner = 'BR', status = 'eliminated' WHERE id = 'GY';
UPDATE countries SET current_owner = 'US', status = 'eliminated' WHERE id = 'HT';
UPDATE countries SET current_owner = 'US', status = 'eliminated' WHERE id = 'HN';
UPDATE countries SET current_owner = 'DE', status = 'eliminated' WHERE id = 'HU';
UPDATE countries SET current_owner = 'GB', status = 'eliminated' WHERE id = 'IS';
UPDATE countries SET current_owner = 'IN', status = 'eliminated' WHERE id = 'ID';
UPDATE countries SET current_owner = 'PK', status = 'eliminated' WHERE id = 'IR';
UPDATE countries SET current_owner = 'TR', status = 'eliminated' WHERE id = 'IQ';
UPDATE countries SET current_owner = 'GB', status = 'eliminated' WHERE id = 'IE';
UPDATE countries SET current_owner = 'FR', status = 'eliminated' WHERE id = 'IT';
UPDATE countries SET current_owner = 'US', status = 'eliminated' WHERE id = 'JM';
UPDATE countries SET current_owner = 'RU', status = 'eliminated' WHERE id = 'KZ';
UPDATE countries SET current_owner = 'CN', status = 'eliminated' WHERE id = 'KP';
UPDATE countries SET current_owner = 'SA', status = 'eliminated' WHERE id = 'KW';
UPDATE countries SET current_owner = 'IN', status = 'eliminated' WHERE id = 'LA';
UPDATE countries SET current_owner = 'SE', status = 'eliminated' WHERE id = 'LV';
UPDATE countries SET current_owner = 'ZA', status = 'eliminated' WHERE id = 'LS';
UPDATE countries SET current_owner = 'EG', status = 'eliminated' WHERE id = 'LY';
UPDATE countries SET current_owner = 'SE', status = 'eliminated' WHERE id = 'LT';
UPDATE countries SET current_owner = 'FR', status = 'eliminated' WHERE id = 'LU';
UPDATE countries SET current_owner = 'ZA', status = 'eliminated' WHERE id = 'MW';
UPDATE countries SET current_owner = 'IN', status = 'eliminated' WHERE id = 'MY';
UPDATE countries SET current_owner = 'DZ', status = 'eliminated' WHERE id = 'ML';
UPDATE countries SET current_owner = 'DZ', status = 'eliminated' WHERE id = 'MR';
UPDATE countries SET current_owner = 'US', status = 'eliminated' WHERE id = 'MX';
UPDATE countries SET current_owner = 'CN', status = 'eliminated' WHERE id = 'MN';
UPDATE countries SET current_owner = 'DZ', status = 'eliminated' WHERE id = 'MA';
UPDATE countries SET current_owner = 'ZA', status = 'eliminated' WHERE id = 'MZ';
UPDATE countries SET current_owner = 'IN', status = 'eliminated' WHERE id = 'MM';
UPDATE countries SET current_owner = 'ZA', status = 'eliminated' WHERE id = 'NA';
UPDATE countries SET current_owner = 'IN', status = 'eliminated' WHERE id = 'NP';
UPDATE countries SET current_owner = 'DE', status = 'eliminated' WHERE id = 'NL';
UPDATE countries SET current_owner = 'AU', status = 'eliminated' WHERE id = 'NC';
UPDATE countries SET current_owner = 'AU', status = 'eliminated' WHERE id = 'NZ';
UPDATE countries SET current_owner = 'US', status = 'eliminated' WHERE id = 'NI';
UPDATE countries SET current_owner = 'GR', status = 'eliminated' WHERE id = 'MK';
UPDATE countries SET current_owner = 'GB', status = 'eliminated' WHERE id = 'NO';
UPDATE countries SET current_owner = 'SA', status = 'eliminated' WHERE id = 'OM';
UPDATE countries SET current_owner = 'US', status = 'eliminated' WHERE id = 'PA';
UPDATE countries SET current_owner = 'AU', status = 'eliminated' WHERE id = 'PG';
UPDATE countries SET current_owner = 'BR', status = 'eliminated' WHERE id = 'PY';
UPDATE countries SET current_owner = 'BR', status = 'eliminated' WHERE id = 'PE';
UPDATE countries SET current_owner = 'IN', status = 'eliminated' WHERE id = 'PH';
UPDATE countries SET current_owner = 'DE', status = 'eliminated' WHERE id = 'PL';
UPDATE countries SET current_owner = 'FR', status = 'eliminated' WHERE id = 'PT';
UPDATE countries SET current_owner = 'SA', status = 'eliminated' WHERE id = 'QA';
UPDATE countries SET current_owner = 'KE', status = 'eliminated' WHERE id = 'RW';
UPDATE countries SET current_owner = 'DE', status = 'eliminated' WHERE id = 'SK';
UPDATE countries SET current_owner = 'DE', status = 'eliminated' WHERE id = 'SI';
UPDATE countries SET current_owner = 'EG', status = 'eliminated' WHERE id = 'SS';
UPDATE countries SET current_owner = 'FR', status = 'eliminated' WHERE id = 'ES';
UPDATE countries SET current_owner = 'IN', status = 'eliminated' WHERE id = 'LK';
UPDATE countries SET current_owner = 'EG', status = 'eliminated' WHERE id = 'SD';
UPDATE countries SET current_owner = 'BR', status = 'eliminated' WHERE id = 'SR';
UPDATE countries SET current_owner = 'DE', status = 'eliminated' WHERE id = 'CH';
UPDATE countries SET current_owner = 'TR', status = 'eliminated' WHERE id = 'SY';
UPDATE countries SET current_owner = 'JP', status = 'eliminated' WHERE id = 'TW';
UPDATE countries SET current_owner = 'KE', status = 'eliminated' WHERE id = 'TZ';
UPDATE countries SET current_owner = 'IN', status = 'eliminated' WHERE id = 'TH';
UPDATE countries SET current_owner = 'IN', status = 'eliminated' WHERE id = 'TL';
UPDATE countries SET current_owner = 'NG', status = 'eliminated' WHERE id = 'TG';
UPDATE countries SET current_owner = 'DZ', status = 'eliminated' WHERE id = 'TN';
UPDATE countries SET current_owner = 'KE', status = 'eliminated' WHERE id = 'UG';
UPDATE countries SET current_owner = 'SA', status = 'eliminated' WHERE id = 'AE';
UPDATE countries SET current_owner = 'BR', status = 'eliminated' WHERE id = 'UY';
UPDATE countries SET current_owner = 'BR', status = 'eliminated' WHERE id = 'VE';
UPDATE countries SET current_owner = 'IN', status = 'eliminated' WHERE id = 'VN';
UPDATE countries SET current_owner = 'DZ', status = 'eliminated' WHERE id = 'EH';
UPDATE countries SET current_owner = 'SA', status = 'eliminated' WHERE id = 'YE';
UPDATE countries SET current_owner = 'ZA', status = 'eliminated' WHERE id = 'ZM';
UPDATE countries SET current_owner = 'ZA', status = 'eliminated' WHERE id = 'ZW';

-- 3. Insert all 120 matches (Days 1..13 ended, Day 14 active, Days 15..16 upcoming)
INSERT INTO matches (id, day_number, country_a, country_b, is_featured, scheduled_date, status, votes_a, votes_b, winner) VALUES
  ('day1-in-np', 1, 'NP', 'IN', true, '2026-12-11', 'ended', 3155689, 3704505, 'IN'),
  ('day1-in-bt', 1, 'IN', 'BT', false, '2026-12-11', 'ended', 4068443, 2003860, 'IN'),
  ('day1-us-mx', 1, 'MX', 'US', false, '2026-12-11', 'ended', 677114, 861782, 'US'),
  ('day1-br-uy', 1, 'BR', 'UY', false, '2026-12-11', 'ended', 4058920, 3189152, 'BR'),
  ('day1-gb-ie', 1, 'IE', 'GB', false, '2026-12-11', 'ended', 2077162, 3389054, 'GB'),
  ('day1-fr-be', 1, 'FR', 'BE', false, '2026-12-11', 'ended', 1337413, 819705, 'FR'),
  ('day1-au-nz', 1, 'NZ', 'AU', false, '2026-12-11', 'ended', 850749, 1512443, 'AU'),
  ('day2-in-lk', 2, 'IN', 'LK', true, '2026-12-12', 'ended', 3216089, 2056188, 'IN'),
  ('day2-in-bd', 2, 'BD', 'IN', false, '2026-12-12', 'ended', 1973130, 2511256, 'IN'),
  ('day2-br-py', 2, 'BR', 'PY', false, '2026-12-12', 'ended', 4384671, 2063375, 'BR'),
  ('day2-ar-cl', 2, 'CL', 'AR', false, '2026-12-12', 'ended', 1004463, 2134485, 'AR'),
  ('day2-de-at', 2, 'DE', 'AT', false, '2026-12-12', 'ended', 2055687, 1058991, 'DE'),
  ('day2-de-ch', 2, 'CH', 'DE', false, '2026-12-12', 'ended', 907447, 1419340, 'DE'),
  ('day2-tr-cy', 2, 'TR', 'CY', false, '2026-12-12', 'ended', 5199617, 2678591, 'TR'),
  ('day3-us-cu', 3, 'CU', 'US', true, '2026-12-13', 'ended', 2560761, 4178083, 'US'),
  ('day3-us-gt', 3, 'US', 'GT', false, '2026-12-13', 'ended', 3392043, 2558910, 'US'),
  ('day3-us-hn', 3, 'HN', 'US', false, '2026-12-13', 'ended', 2478270, 2684792, 'US'),
  ('day3-ca-gl', 3, 'CA', 'GL', false, '2026-12-13', 'ended', 4285739, 2307706, 'CA'),
  ('day3-fr-lu', 3, 'LU', 'FR', false, '2026-12-13', 'ended', 2430595, 4138580, 'FR'),
  ('day3-fr-es', 3, 'FR', 'ES', false, '2026-12-13', 'ended', 3353145, 2428139, 'FR'),
  ('day3-eg-sd', 3, 'SD', 'EG', false, '2026-12-13', 'ended', 1038318, 1433868, 'EG'),
  ('day4-in-mm', 4, 'IN', 'MM', true, '2026-12-14', 'ended', 1194973, 901470, 'IN'),
  ('day4-in-th', 4, 'TH', 'IN', false, '2026-12-14', 'ended', 628105, 680447, 'IN'),
  ('day4-br-bo', 4, 'BR', 'BO', false, '2026-12-14', 'ended', 2094216, 1177996, 'BR'),
  ('day4-br-pe', 4, 'PE', 'BR', false, '2026-12-14', 'ended', 1018572, 1465749, 'BR'),
  ('day4-gb-is', 4, 'GB', 'IS', false, '2026-12-14', 'ended', 4876602, 2625863, 'GB'),
  ('day4-gb-no', 4, 'NO', 'GB', false, '2026-12-14', 'ended', 2685830, 4028744, 'GB'),
  ('day4-jp-tw', 4, 'JP', 'TW', false, '2026-12-14', 'ended', 3880376, 2809928, 'JP'),
  ('day5-us-ni', 5, 'NI', 'US', true, '2026-12-15', 'ended', 1496464, 2066546, 'US'),
  ('day5-us-cr', 5, 'US', 'CR', false, '2026-12-15', 'ended', 1470813, 1304306, 'US'),
  ('day5-us-pa', 5, 'PA', 'US', false, '2026-12-15', 'ended', 675658, 1311570, 'US'),
  ('day5-fr-pt', 5, 'FR', 'PT', false, '2026-12-15', 'ended', 2675988, 1505244, 'FR'),
  ('day5-fr-it', 5, 'IT', 'FR', false, '2026-12-15', 'ended', 1391270, 2002071, 'FR'),
  ('day5-tr-sy', 5, 'TR', 'SY', false, '2026-12-15', 'ended', 2185315, 1717033, 'TR'),
  ('day5-tr-ge', 5, 'GE', 'TR', false, '2026-12-15', 'ended', 965482, 2148975, 'TR'),
  ('day6-in-la', 6, 'IN', 'LA', true, '2026-12-16', 'ended', 3031923, 2688686, 'IN'),
  ('day6-in-kh', 6, 'KH', 'IN', false, '2026-12-16', 'ended', 1677124, 3255594, 'IN'),
  ('day6-in-vn', 6, 'IN', 'VN', false, '2026-12-16', 'ended', 2528344, 1616483, 'IN'),
  ('day6-br-co', 6, 'CO', 'BR', false, '2026-12-16', 'ended', 2748819, 3359668, 'BR'),
  ('day6-br-ec', 6, 'BR', 'EC', false, '2026-12-16', 'ended', 3618005, 1702591, 'BR'),
  ('day6-dz-tn', 6, 'TN', 'DZ', false, '2026-12-16', 'ended', 1304306, 1470813, 'DZ'),
  ('day6-dz-ma', 6, 'DZ', 'MA', false, '2026-12-16', 'ended', 1311570, 675658, 'DZ'),
  ('day7-au-pg', 7, 'PG', 'AU', true, '2026-12-17', 'ended', 1570693, 2792343, 'AU'),
  ('day7-au-fj', 7, 'AU', 'FJ', false, '2026-12-17', 'ended', 2109336, 1465809, 'AU'),
  ('day7-au-nc', 7, 'NC', 'AU', false, '2026-12-17', 'ended', 1282137, 1505117, 'AU'),
  ('day7-de-nl', 7, 'DE', 'NL', false, '2026-12-17', 'ended', 1436752, 1326232, 'DE'),
  ('day7-de-dk', 7, 'DK', 'DE', false, '2026-12-17', 'ended', 691283, 1283810, 'DE'),
  ('day7-de-cz', 7, 'DE', 'CZ', false, '2026-12-17', 'ended', 4792321, 3194881, 'DE'),
  ('day7-eg-ly', 7, 'LY', 'EG', false, '2026-12-17', 'ended', 934566, 1985952, 'EG'),
  ('day8-in-my', 8, 'IN', 'MY', true, '2026-12-18', 'ended', 1704999, 839776, 'IN'),
  ('day8-in-id', 8, 'ID', 'IN', false, '2026-12-18', 'ended', 667616, 1089268, 'IN'),
  ('day8-br-ve', 8, 'BR', 'VE', false, '2026-12-18', 'ended', 2083505, 1637039, 'BR'),
  ('day8-br-gy', 8, 'GY', 'BR', false, '2026-12-18', 'ended', 909122, 2023531, 'BR'),
  ('day8-br-sr', 8, 'BR', 'SR', false, '2026-12-18', 'ended', 1372648, 772114, 'BR'),
  ('day8-gr-al', 8, 'AL', 'GR', false, '2026-12-18', 'ended', 3438195, 3724711, 'GR'),
  ('day8-gr-mk', 8, 'GR', 'MK', false, '2026-12-18', 'ended', 4143760, 2231255, 'GR'),
  ('day8-gr-bg', 8, 'BG', 'GR', false, '2026-12-18', 'ended', 2234850, 3352274, 'GR'),
  ('day9-cn-mn', 9, 'MN', 'CN', true, '2026-12-19', 'ended', 1993477, 4236139, 'CN'),
  ('day9-cn-kp', 9, 'CN', 'KP', false, '2026-12-19', 'ended', 3428287, 2013438, 'CN'),
  ('day9-ru-by', 9, 'BY', 'RU', false, '2026-12-19', 'ended', 752373, 919566, 'RU'),
  ('day9-ru-kz', 9, 'RU', 'KZ', false, '2026-12-19', 'ended', 5225153, 2458895, 'RU'),
  ('day9-za-na', 9, 'NA', 'ZA', false, '2026-12-19', 'ended', 2732983, 3932830, 'ZA'),
  ('day9-za-bw', 9, 'ZA', 'BW', false, '2026-12-19', 'ended', 3174078, 2703844, 'ZA'),
  ('day9-za-zw', 9, 'ZW', 'ZA', false, '2026-12-19', 'ended', 1679710, 3410321, 'ZA'),
  ('day10-pk-af', 10, 'PK', 'AF', true, '2026-12-20', 'ended', 2187130, 1230260, 'PK'),
  ('day10-pk-ir', 10, 'IR', 'PK', false, '2026-12-20', 'ended', 1078095, 1551404, 'PK'),
  ('day10-tr-iq', 10, 'TR', 'IQ', false, '2026-12-20', 'ended', 2665747, 2460689, 'TR'),
  ('day10-tr-am', 10, 'AM', 'TR', false, '2026-12-20', 'ended', 1518491, 2820054, 'TR'),
  ('day10-tr-az', 10, 'TR', 'AZ', false, '2026-12-20', 'ended', 2130392, 1420262, 'TR'),
  ('day10-ng-gh', 10, 'GH', 'NG', false, '2026-12-20', 'ended', 407722, 827799, 'NG'),
  ('day10-ng-bj', 10, 'NG', 'BJ', false, '2026-12-20', 'ended', 4493531, 2754099, 'NG'),
  ('day10-ng-tg', 10, 'TG', 'NG', false, '2026-12-20', 'ended', 2777688, 3682051, 'NG'),
  ('day11-us-bs', 11, 'BS', 'US', true, '2026-12-21', 'ended', 2748783, 4886725, 'US'),
  ('day11-us-jm', 11, 'US', 'JM', false, '2026-12-21', 'ended', 4040094, 2807523, 'US'),
  ('day11-us-ht', 11, 'HT', 'US', false, '2026-12-21', 'ended', 2787474, 3272252, 'US'),
  ('day11-us-do', 11, 'US', 'DO', false, '2026-12-21', 'ended', 3532129, 1739706, 'US'),
  ('day11-us-bz', 11, 'BZ', 'US', false, '2026-12-21', 'ended', 1703899, 2780045, 'US'),
  ('day11-us-sv', 11, 'US', 'SV', false, '2026-12-21', 'ended', 2106750, 1589303, 'US'),
  ('day11-sa-ye', 11, 'YE', 'SA', false, '2026-12-21', 'ended', 1772984, 2892764, 'SA'),
  ('day11-sa-om', 11, 'SA', 'OM', false, '2026-12-21', 'ended', 2210378, 1667479, 'SA'),
  ('day11-sa-ae', 11, 'AE', 'SA', false, '2026-12-21', 'ended', 1483184, 1606782, 'SA'),
  ('day11-sa-qa', 11, 'SA', 'QA', false, '2026-12-21', 'ended', 1496349, 805726, 'SA'),
  ('day11-sa-kw', 11, 'KW', 'SA', false, '2026-12-21', 'ended', 605674, 908510, 'SA'),
  ('day12-de-pl', 12, 'DE', 'PL', true, '2026-12-22', 'ended', 2631468, 1355604, 'DE'),
  ('day12-de-sk', 12, 'SK', 'DE', false, '2026-12-22', 'ended', 1247681, 1951500, 'DE'),
  ('day12-de-hu', 12, 'DE', 'HU', false, '2026-12-22', 'ended', 1350322, 1060968, 'DE'),
  ('day12-de-si', 12, 'SI', 'DE', false, '2026-12-22', 'ended', 503254, 1120145, 'DE'),
  ('day12-de-hr', 12, 'DE', 'HR', false, '2026-12-22', 'ended', 4886725, 2748783, 'DE'),
  ('day12-eg-ss', 12, 'SS', 'EG', false, '2026-12-22', 'ended', 1181659, 1387165, 'EG'),
  ('day12-eg-er', 12, 'EG', 'ER', false, '2026-12-22', 'ended', 1193225, 587708, 'EG'),
  ('day12-eg-dj', 12, 'DJ', 'EG', false, '2026-12-22', 'ended', 2961356, 4831686, 'EG'),
  ('day12-dz-eh', 12, 'DZ', 'EH', false, '2026-12-22', 'ended', 2780045, 1703899, 'DZ'),
  ('day12-dz-mr', 12, 'MR', 'DZ', false, '2026-12-22', 'ended', 1589303, 2106750, 'DZ'),
  ('day12-dz-ml', 12, 'DZ', 'ML', false, '2026-12-22', 'ended', 1512244, 1395918, 'DZ'),
  ('day13-in-ph', 13, 'PH', 'IN', true, '2026-12-23', 'ended', 477765, 927425, 'IN'),
  ('day13-in-bn', 13, 'IN', 'BN', false, '2026-12-23', 'ended', 4524552, 2892747, 'IN'),
  ('day13-in-tl', 13, 'TL', 'IN', false, '2026-12-23', 'ended', 2916940, 3712468, 'IN'),
  ('day13-za-ls', 13, 'ZA', 'LS', false, '2026-12-23', 'ended', 4425140, 3476896, 'ZA'),
  ('day13-za-sz', 13, 'SZ', 'ZA', false, '2026-12-23', 'ended', 2205385, 4908760, 'ZA'),
  ('day13-za-mz', 13, 'ZA', 'MZ', false, '2026-12-23', 'ended', 4048803, 2277451, 'ZA'),
  ('day13-za-zm', 13, 'ZM', 'ZA', false, '2026-12-23', 'ended', 2270729, 3267634, 'ZA'),
  ('day13-za-mw', 13, 'ZA', 'MW', false, '2026-12-23', 'ended', 2565255, 2185217, 'ZA'),
  ('day13-ke-ug', 13, 'UG', 'KE', false, '2026-12-23', 'ended', 3333348, 3611128, 'KE'),
  ('day13-ke-tz', 13, 'KE', 'TZ', false, '2026-12-23', 'ended', 4001780, 2154805, 'KE'),
  ('day13-ke-rw', 13, 'RW', 'KE', false, '2026-12-23', 'ended', 2147478, 3221216, 'KE'),
  ('day13-ke-bi', 13, 'KE', 'BI', false, '2026-12-23', 'ended', 2519442, 2061361, 'KE'),
  ('day13-se-fi', 13, 'FI', 'SE', false, '2026-12-23', 'ended', 1282524, 2280044, 'SE'),
  ('day13-se-ee', 13, 'SE', 'EE', false, '2026-12-23', 'ended', 1637059, 1137618, 'SE'),
  ('day13-se-lv', 13, 'LV', 'SE', false, '2026-12-23', 'ended', 913922, 1072864, 'SE'),
  ('day13-se-lt', 13, 'SE', 'LT', false, '2026-12-23', 'ended', 5359260, 2639635, 'SE'),
  ('day14-in-pk', 14, 'IN', 'PK', true, '2026-12-24', 'active', 12410230, 10489120, NULL),
  ('day14-br-ar', 14, 'BR', 'AR', false, '2026-12-24', 'active', 4820410, 4449600, NULL),
  ('day14-gb-fr', 14, 'GB', 'FR', false, '2026-12-24', 'active', 3615900, 3763480, NULL),
  ('day14-gr-tr', 14, 'GR', 'TR', false, '2026-12-24', 'active', 2310800, 3102540, NULL),
  ('day15-us-ca', 15, 'US', 'CA', true, '2026-12-25', 'upcoming', 0, 0, NULL),
  ('day15-jp-kr', 15, 'JP', 'KR', false, '2026-12-25', 'upcoming', 0, 0, NULL),
  ('day15-eg-dz', 15, 'EG', 'DZ', false, '2026-12-25', 'upcoming', 0, 0, NULL),
  ('day16-de-se', 16, 'DE', 'SE', true, '2026-12-26', 'upcoming', 0, 0, NULL),
  ('day16-za-ng', 16, 'ZA', 'NG', false, '2026-12-26', 'upcoming', 0, 0, NULL),
  ('day16-cn-au', 16, 'CN', 'AU', false, '2026-12-26', 'upcoming', 0, 0, NULL)
ON CONFLICT (id) DO UPDATE SET day_number = EXCLUDED.day_number, status = EXCLUDED.status, votes_a = EXCLUDED.votes_a, votes_b = EXCLUDED.votes_b, winner = EXCLUDED.winner;

-- 4. Insert Day 0..13 daily_history snapshots (14 frames for Replay Timelapse)
INSERT INTO daily_history (day_number, conquered_map_state, summary_text, created_at) VALUES
  (0, '{"AF":"AF","AL":"AL","DZ":"DZ","AO":"AO","AR":"AR","AM":"AM","AU":"AU","AT":"AT","AZ":"AZ","BS":"BS","BD":"BD","BY":"BY","BE":"BE","BZ":"BZ","BJ":"BJ","BT":"BT","BO":"BO","BA":"BA","BW":"BW","BR":"BR","BN":"BN","BG":"BG","BF":"BF","BI":"BI","KH":"KH","CM":"CM","CA":"CA","CF":"CF","TD":"TD","CL":"CL","CN":"CN","CO":"CO","CG":"CG","CD":"CD","CR":"CR","CI":"CI","HR":"HR","CU":"CU","CY":"CY","CZ":"CZ","DK":"DK","DJ":"DJ","DO":"DO","EC":"EC","EG":"EG","SV":"SV","GQ":"GQ","ER":"ER","EE":"EE","SZ":"SZ","ET":"ET","FK":"FK","FJ":"FJ","FI":"FI","FR":"FR","GA":"GA","GM":"GM","GE":"GE","DE":"DE","GH":"GH","GR":"GR","GL":"GL","GT":"GT","GN":"GN","GW":"GW","GY":"GY","HT":"HT","HN":"HN","HU":"HU","IS":"IS","IN":"IN","ID":"ID","IR":"IR","IQ":"IQ","IE":"IE","IL":"IL","IT":"IT","JM":"JM","JP":"JP","JO":"JO","KZ":"KZ","KE":"KE","KP":"KP","KR":"KR","KW":"KW","KG":"KG","LA":"LA","LV":"LV","LB":"LB","LS":"LS","LR":"LR","LY":"LY","LT":"LT","LU":"LU","MG":"MG","MW":"MW","MY":"MY","ML":"ML","MR":"MR","MX":"MX","MD":"MD","MN":"MN","ME":"ME","MA":"MA","MZ":"MZ","MM":"MM","NA":"NA","NP":"NP","NL":"NL","NC":"NC","NZ":"NZ","NI":"NI","NE":"NE","NG":"NG","MK":"MK","NO":"NO","OM":"OM","PK":"PK","PS":"PS","PA":"PA","PG":"PG","PY":"PY","PE":"PE","PH":"PH","PL":"PL","PT":"PT","PR":"PR","QA":"QA","RO":"RO","RU":"RU","RW":"RW","SA":"SA","SN":"SN","RS":"RS","SL":"SL","SK":"SK","SI":"SI","SB":"SB","SO":"SO","ZA":"ZA","SS":"SS","ES":"ES","LK":"LK","SD":"SD","SR":"SR","SE":"SE","CH":"CH","SY":"SY","TW":"TW","TJ":"TJ","TZ":"TZ","TH":"TH","TL":"TL","TG":"TG","TT":"TT","TN":"TN","TR":"TR","TM":"TM","UG":"UG","UA":"UA","AE":"AE","GB":"GB","US":"US","UY":"UY","UZ":"UZ","VU":"VU","VE":"VE","VN":"VN","EH":"EH","YE":"YE","ZM":"ZM","ZW":"ZW"}'::jsonb, 'Day 0: Tournament begins — every sovereign nation stands alone.', '2026-12-10T13:14:17.886Z'::timestamptz),
  (1, '{"AF":"AF","AL":"AL","DZ":"DZ","AO":"AO","AR":"AR","AM":"AM","AU":"AU","AT":"AT","AZ":"AZ","BS":"BS","BD":"BD","BY":"BY","BE":"FR","BZ":"BZ","BJ":"BJ","BT":"IN","BO":"BO","BA":"BA","BW":"BW","BR":"BR","BN":"BN","BG":"BG","BF":"BF","BI":"BI","KH":"KH","CM":"CM","CA":"CA","CF":"CF","TD":"TD","CL":"CL","CN":"CN","CO":"CO","CG":"CG","CD":"CD","CR":"CR","CI":"CI","HR":"HR","CU":"CU","CY":"CY","CZ":"CZ","DK":"DK","DJ":"DJ","DO":"DO","EC":"EC","EG":"EG","SV":"SV","GQ":"GQ","ER":"ER","EE":"EE","SZ":"SZ","ET":"ET","FK":"FK","FJ":"FJ","FI":"FI","FR":"FR","GA":"GA","GM":"GM","GE":"GE","DE":"DE","GH":"GH","GR":"GR","GL":"GL","GT":"GT","GN":"GN","GW":"GW","GY":"GY","HT":"HT","HN":"HN","HU":"HU","IS":"IS","IN":"IN","ID":"ID","IR":"IR","IQ":"IQ","IE":"GB","IL":"IL","IT":"IT","JM":"JM","JP":"JP","JO":"JO","KZ":"KZ","KE":"KE","KP":"KP","KR":"KR","KW":"KW","KG":"KG","LA":"LA","LV":"LV","LB":"LB","LS":"LS","LR":"LR","LY":"LY","LT":"LT","LU":"LU","MG":"MG","MW":"MW","MY":"MY","ML":"ML","MR":"MR","MX":"US","MD":"MD","MN":"MN","ME":"ME","MA":"MA","MZ":"MZ","MM":"MM","NA":"NA","NP":"IN","NL":"NL","NC":"NC","NZ":"AU","NI":"NI","NE":"NE","NG":"NG","MK":"MK","NO":"NO","OM":"OM","PK":"PK","PS":"PS","PA":"PA","PG":"PG","PY":"PY","PE":"PE","PH":"PH","PL":"PL","PT":"PT","PR":"PR","QA":"QA","RO":"RO","RU":"RU","RW":"RW","SA":"SA","SN":"SN","RS":"RS","SL":"SL","SK":"SK","SI":"SI","SB":"SB","SO":"SO","ZA":"ZA","SS":"SS","ES":"ES","LK":"LK","SD":"SD","SR":"SR","SE":"SE","CH":"CH","SY":"SY","TW":"TW","TJ":"TJ","TZ":"TZ","TH":"TH","TL":"TL","TG":"TG","TT":"TT","TN":"TN","TR":"TR","TM":"TM","UG":"UG","UA":"UA","AE":"AE","GB":"GB","US":"US","UY":"BR","UZ":"UZ","VU":"VU","VE":"VE","VN":"VN","EH":"EH","YE":"YE","ZM":"ZM","ZW":"ZW"}'::jsonb, 'Day 1: Opening salvos! India, USA, Brazil, UK, France, and Australia claim first neighbors.', '2026-12-12T13:14:17.886Z'::timestamptz),
  (2, '{"AF":"AF","AL":"AL","DZ":"DZ","AO":"AO","AR":"AR","AM":"AM","AU":"AU","AT":"DE","AZ":"AZ","BS":"BS","BD":"IN","BY":"BY","BE":"FR","BZ":"BZ","BJ":"BJ","BT":"IN","BO":"BO","BA":"BA","BW":"BW","BR":"BR","BN":"BN","BG":"BG","BF":"BF","BI":"BI","KH":"KH","CM":"CM","CA":"CA","CF":"CF","TD":"TD","CL":"AR","CN":"CN","CO":"CO","CG":"CG","CD":"CD","CR":"CR","CI":"CI","HR":"HR","CU":"CU","CY":"TR","CZ":"CZ","DK":"DK","DJ":"DJ","DO":"DO","EC":"EC","EG":"EG","SV":"SV","GQ":"GQ","ER":"ER","EE":"EE","SZ":"SZ","ET":"ET","FK":"FK","FJ":"FJ","FI":"FI","FR":"FR","GA":"GA","GM":"GM","GE":"GE","DE":"DE","GH":"GH","GR":"GR","GL":"GL","GT":"GT","GN":"GN","GW":"GW","GY":"GY","HT":"HT","HN":"HN","HU":"HU","IS":"IS","IN":"IN","ID":"ID","IR":"IR","IQ":"IQ","IE":"GB","IL":"IL","IT":"IT","JM":"JM","JP":"JP","JO":"JO","KZ":"KZ","KE":"KE","KP":"KP","KR":"KR","KW":"KW","KG":"KG","LA":"LA","LV":"LV","LB":"LB","LS":"LS","LR":"LR","LY":"LY","LT":"LT","LU":"LU","MG":"MG","MW":"MW","MY":"MY","ML":"ML","MR":"MR","MX":"US","MD":"MD","MN":"MN","ME":"ME","MA":"MA","MZ":"MZ","MM":"MM","NA":"NA","NP":"IN","NL":"NL","NC":"NC","NZ":"AU","NI":"NI","NE":"NE","NG":"NG","MK":"MK","NO":"NO","OM":"OM","PK":"PK","PS":"PS","PA":"PA","PG":"PG","PY":"BR","PE":"PE","PH":"PH","PL":"PL","PT":"PT","PR":"PR","QA":"QA","RO":"RO","RU":"RU","RW":"RW","SA":"SA","SN":"SN","RS":"RS","SL":"SL","SK":"SK","SI":"SI","SB":"SB","SO":"SO","ZA":"ZA","SS":"SS","ES":"ES","LK":"IN","SD":"SD","SR":"SR","SE":"SE","CH":"DE","SY":"SY","TW":"TW","TJ":"TJ","TZ":"TZ","TH":"TH","TL":"TL","TG":"TG","TT":"TT","TN":"TN","TR":"TR","TM":"TM","UG":"UG","UA":"UA","AE":"AE","GB":"GB","US":"US","UY":"BR","UZ":"UZ","VU":"VU","VE":"VE","VN":"VN","EH":"EH","YE":"YE","ZM":"ZM","ZW":"ZW"}'::jsonb, 'Day 2: Indian Empire expands across South Asia; Germany unifies the Alpine corridor.', '2026-12-13T13:14:17.886Z'::timestamptz),
  (3, '{"AF":"AF","AL":"AL","DZ":"DZ","AO":"AO","AR":"AR","AM":"AM","AU":"AU","AT":"DE","AZ":"AZ","BS":"BS","BD":"IN","BY":"BY","BE":"FR","BZ":"BZ","BJ":"BJ","BT":"IN","BO":"BO","BA":"BA","BW":"BW","BR":"BR","BN":"BN","BG":"BG","BF":"BF","BI":"BI","KH":"KH","CM":"CM","CA":"CA","CF":"CF","TD":"TD","CL":"AR","CN":"CN","CO":"CO","CG":"CG","CD":"CD","CR":"CR","CI":"CI","HR":"HR","CU":"US","CY":"TR","CZ":"CZ","DK":"DK","DJ":"DJ","DO":"DO","EC":"EC","EG":"EG","SV":"SV","GQ":"GQ","ER":"ER","EE":"EE","SZ":"SZ","ET":"ET","FK":"FK","FJ":"FJ","FI":"FI","FR":"FR","GA":"GA","GM":"GM","GE":"GE","DE":"DE","GH":"GH","GR":"GR","GL":"CA","GT":"US","GN":"GN","GW":"GW","GY":"GY","HT":"HT","HN":"US","HU":"HU","IS":"IS","IN":"IN","ID":"ID","IR":"IR","IQ":"IQ","IE":"GB","IL":"IL","IT":"IT","JM":"JM","JP":"JP","JO":"JO","KZ":"KZ","KE":"KE","KP":"KP","KR":"KR","KW":"KW","KG":"KG","LA":"LA","LV":"LV","LB":"LB","LS":"LS","LR":"LR","LY":"LY","LT":"LT","LU":"FR","MG":"MG","MW":"MW","MY":"MY","ML":"ML","MR":"MR","MX":"US","MD":"MD","MN":"MN","ME":"ME","MA":"MA","MZ":"MZ","MM":"MM","NA":"NA","NP":"IN","NL":"NL","NC":"NC","NZ":"AU","NI":"NI","NE":"NE","NG":"NG","MK":"MK","NO":"NO","OM":"OM","PK":"PK","PS":"PS","PA":"PA","PG":"PG","PY":"BR","PE":"PE","PH":"PH","PL":"PL","PT":"PT","PR":"PR","QA":"QA","RO":"RO","RU":"RU","RW":"RW","SA":"SA","SN":"SN","RS":"RS","SL":"SL","SK":"SK","SI":"SI","SB":"SB","SO":"SO","ZA":"ZA","SS":"SS","ES":"FR","LK":"IN","SD":"EG","SR":"SR","SE":"SE","CH":"DE","SY":"SY","TW":"TW","TJ":"TJ","TZ":"TZ","TH":"TH","TL":"TL","TG":"TG","TT":"TT","TN":"TN","TR":"TR","TM":"TM","UG":"UG","UA":"UA","AE":"AE","GB":"GB","US":"US","UY":"BR","UZ":"UZ","VU":"VU","VE":"VE","VN":"VN","EH":"EH","YE":"YE","ZM":"ZM","ZW":"ZW"}'::jsonb, 'Day 3: USA pushes into Central America while France conquers Iberia.', '2026-12-14T13:14:17.886Z'::timestamptz),
  (4, '{"AF":"AF","AL":"AL","DZ":"DZ","AO":"AO","AR":"AR","AM":"AM","AU":"AU","AT":"DE","AZ":"AZ","BS":"BS","BD":"IN","BY":"BY","BE":"FR","BZ":"BZ","BJ":"BJ","BT":"IN","BO":"BR","BA":"BA","BW":"BW","BR":"BR","BN":"BN","BG":"BG","BF":"BF","BI":"BI","KH":"KH","CM":"CM","CA":"CA","CF":"CF","TD":"TD","CL":"AR","CN":"CN","CO":"CO","CG":"CG","CD":"CD","CR":"CR","CI":"CI","HR":"HR","CU":"US","CY":"TR","CZ":"CZ","DK":"DK","DJ":"DJ","DO":"DO","EC":"EC","EG":"EG","SV":"SV","GQ":"GQ","ER":"ER","EE":"EE","SZ":"SZ","ET":"ET","FK":"FK","FJ":"FJ","FI":"FI","FR":"FR","GA":"GA","GM":"GM","GE":"GE","DE":"DE","GH":"GH","GR":"GR","GL":"CA","GT":"US","GN":"GN","GW":"GW","GY":"GY","HT":"HT","HN":"US","HU":"HU","IS":"GB","IN":"IN","ID":"ID","IR":"IR","IQ":"IQ","IE":"GB","IL":"IL","IT":"IT","JM":"JM","JP":"JP","JO":"JO","KZ":"KZ","KE":"KE","KP":"KP","KR":"KR","KW":"KW","KG":"KG","LA":"LA","LV":"LV","LB":"LB","LS":"LS","LR":"LR","LY":"LY","LT":"LT","LU":"FR","MG":"MG","MW":"MW","MY":"MY","ML":"ML","MR":"MR","MX":"US","MD":"MD","MN":"MN","ME":"ME","MA":"MA","MZ":"MZ","MM":"IN","NA":"NA","NP":"IN","NL":"NL","NC":"NC","NZ":"AU","NI":"NI","NE":"NE","NG":"NG","MK":"MK","NO":"GB","OM":"OM","PK":"PK","PS":"PS","PA":"PA","PG":"PG","PY":"BR","PE":"BR","PH":"PH","PL":"PL","PT":"PT","PR":"PR","QA":"QA","RO":"RO","RU":"RU","RW":"RW","SA":"SA","SN":"SN","RS":"RS","SL":"SL","SK":"SK","SI":"SI","SB":"SB","SO":"SO","ZA":"ZA","SS":"SS","ES":"FR","LK":"IN","SD":"EG","SR":"SR","SE":"SE","CH":"DE","SY":"SY","TW":"JP","TJ":"TJ","TZ":"TZ","TH":"IN","TL":"TL","TG":"TG","TT":"TT","TN":"TN","TR":"TR","TM":"TM","UG":"UG","UA":"UA","AE":"AE","GB":"GB","US":"US","UY":"BR","UZ":"UZ","VU":"VU","VE":"VE","VN":"VN","EH":"EH","YE":"YE","ZM":"ZM","ZW":"ZW"}'::jsonb, 'Day 4: India reaches Southeast Asia; Brazil sweeps the Andes; UK takes the North Sea.', '2026-12-15T13:14:17.886Z'::timestamptz),
  (5, '{"AF":"AF","AL":"AL","DZ":"DZ","AO":"AO","AR":"AR","AM":"AM","AU":"AU","AT":"DE","AZ":"AZ","BS":"BS","BD":"IN","BY":"BY","BE":"FR","BZ":"BZ","BJ":"BJ","BT":"IN","BO":"BR","BA":"BA","BW":"BW","BR":"BR","BN":"BN","BG":"BG","BF":"BF","BI":"BI","KH":"KH","CM":"CM","CA":"CA","CF":"CF","TD":"TD","CL":"AR","CN":"CN","CO":"CO","CG":"CG","CD":"CD","CR":"US","CI":"CI","HR":"HR","CU":"US","CY":"TR","CZ":"CZ","DK":"DK","DJ":"DJ","DO":"DO","EC":"EC","EG":"EG","SV":"SV","GQ":"GQ","ER":"ER","EE":"EE","SZ":"SZ","ET":"ET","FK":"FK","FJ":"FJ","FI":"FI","FR":"FR","GA":"GA","GM":"GM","GE":"TR","DE":"DE","GH":"GH","GR":"GR","GL":"CA","GT":"US","GN":"GN","GW":"GW","GY":"GY","HT":"HT","HN":"US","HU":"HU","IS":"GB","IN":"IN","ID":"ID","IR":"IR","IQ":"IQ","IE":"GB","IL":"IL","IT":"FR","JM":"JM","JP":"JP","JO":"JO","KZ":"KZ","KE":"KE","KP":"KP","KR":"KR","KW":"KW","KG":"KG","LA":"LA","LV":"LV","LB":"LB","LS":"LS","LR":"LR","LY":"LY","LT":"LT","LU":"FR","MG":"MG","MW":"MW","MY":"MY","ML":"ML","MR":"MR","MX":"US","MD":"MD","MN":"MN","ME":"ME","MA":"MA","MZ":"MZ","MM":"IN","NA":"NA","NP":"IN","NL":"NL","NC":"NC","NZ":"AU","NI":"US","NE":"NE","NG":"NG","MK":"MK","NO":"GB","OM":"OM","PK":"PK","PS":"PS","PA":"US","PG":"PG","PY":"BR","PE":"BR","PH":"PH","PL":"PL","PT":"FR","PR":"PR","QA":"QA","RO":"RO","RU":"RU","RW":"RW","SA":"SA","SN":"SN","RS":"RS","SL":"SL","SK":"SK","SI":"SI","SB":"SB","SO":"SO","ZA":"ZA","SS":"SS","ES":"FR","LK":"IN","SD":"EG","SR":"SR","SE":"SE","CH":"DE","SY":"TR","TW":"JP","TJ":"TJ","TZ":"TZ","TH":"IN","TL":"TL","TG":"TG","TT":"TT","TN":"TN","TR":"TR","TM":"TM","UG":"UG","UA":"UA","AE":"AE","GB":"GB","US":"US","UY":"BR","UZ":"UZ","VU":"VU","VE":"VE","VN":"VN","EH":"EH","YE":"YE","ZM":"ZM","ZW":"ZW"}'::jsonb, 'Day 5: France dominates Western Europe; Turkey expands across the Levant.', '2026-12-16T13:14:17.886Z'::timestamptz),
  (6, '{"AF":"AF","AL":"AL","DZ":"DZ","AO":"AO","AR":"AR","AM":"AM","AU":"AU","AT":"DE","AZ":"AZ","BS":"BS","BD":"IN","BY":"BY","BE":"FR","BZ":"BZ","BJ":"BJ","BT":"IN","BO":"BR","BA":"BA","BW":"BW","BR":"BR","BN":"BN","BG":"BG","BF":"BF","BI":"BI","KH":"IN","CM":"CM","CA":"CA","CF":"CF","TD":"TD","CL":"AR","CN":"CN","CO":"BR","CG":"CG","CD":"CD","CR":"US","CI":"CI","HR":"HR","CU":"US","CY":"TR","CZ":"CZ","DK":"DK","DJ":"DJ","DO":"DO","EC":"BR","EG":"EG","SV":"SV","GQ":"GQ","ER":"ER","EE":"EE","SZ":"SZ","ET":"ET","FK":"FK","FJ":"FJ","FI":"FI","FR":"FR","GA":"GA","GM":"GM","GE":"TR","DE":"DE","GH":"GH","GR":"GR","GL":"CA","GT":"US","GN":"GN","GW":"GW","GY":"GY","HT":"HT","HN":"US","HU":"HU","IS":"GB","IN":"IN","ID":"ID","IR":"IR","IQ":"IQ","IE":"GB","IL":"IL","IT":"FR","JM":"JM","JP":"JP","JO":"JO","KZ":"KZ","KE":"KE","KP":"KP","KR":"KR","KW":"KW","KG":"KG","LA":"IN","LV":"LV","LB":"LB","LS":"LS","LR":"LR","LY":"LY","LT":"LT","LU":"FR","MG":"MG","MW":"MW","MY":"MY","ML":"ML","MR":"MR","MX":"US","MD":"MD","MN":"MN","ME":"ME","MA":"DZ","MZ":"MZ","MM":"IN","NA":"NA","NP":"IN","NL":"NL","NC":"NC","NZ":"AU","NI":"US","NE":"NE","NG":"NG","MK":"MK","NO":"GB","OM":"OM","PK":"PK","PS":"PS","PA":"US","PG":"PG","PY":"BR","PE":"BR","PH":"PH","PL":"PL","PT":"FR","PR":"PR","QA":"QA","RO":"RO","RU":"RU","RW":"RW","SA":"SA","SN":"SN","RS":"RS","SL":"SL","SK":"SK","SI":"SI","SB":"SB","SO":"SO","ZA":"ZA","SS":"SS","ES":"FR","LK":"IN","SD":"EG","SR":"SR","SE":"SE","CH":"DE","SY":"TR","TW":"JP","TJ":"TJ","TZ":"TZ","TH":"IN","TL":"TL","TG":"TG","TT":"TT","TN":"DZ","TR":"TR","TM":"TM","UG":"UG","UA":"UA","AE":"AE","GB":"GB","US":"US","UY":"BR","UZ":"UZ","VU":"VU","VE":"VE","VN":"IN","EH":"EH","YE":"YE","ZM":"ZM","ZW":"ZW"}'::jsonb, 'Day 6: Indian Empire sweeps Indochina; Algeria rises as the Maghreb superpower.', '2026-12-17T13:14:17.886Z'::timestamptz),
  (7, '{"AF":"AF","AL":"AL","DZ":"DZ","AO":"AO","AR":"AR","AM":"AM","AU":"AU","AT":"DE","AZ":"AZ","BS":"BS","BD":"IN","BY":"BY","BE":"FR","BZ":"BZ","BJ":"BJ","BT":"IN","BO":"BR","BA":"BA","BW":"BW","BR":"BR","BN":"BN","BG":"BG","BF":"BF","BI":"BI","KH":"IN","CM":"CM","CA":"CA","CF":"CF","TD":"TD","CL":"AR","CN":"CN","CO":"BR","CG":"CG","CD":"CD","CR":"US","CI":"CI","HR":"HR","CU":"US","CY":"TR","CZ":"DE","DK":"DE","DJ":"DJ","DO":"DO","EC":"BR","EG":"EG","SV":"SV","GQ":"GQ","ER":"ER","EE":"EE","SZ":"SZ","ET":"ET","FK":"FK","FJ":"AU","FI":"FI","FR":"FR","GA":"GA","GM":"GM","GE":"TR","DE":"DE","GH":"GH","GR":"GR","GL":"CA","GT":"US","GN":"GN","GW":"GW","GY":"GY","HT":"HT","HN":"US","HU":"HU","IS":"GB","IN":"IN","ID":"ID","IR":"IR","IQ":"IQ","IE":"GB","IL":"IL","IT":"FR","JM":"JM","JP":"JP","JO":"JO","KZ":"KZ","KE":"KE","KP":"KP","KR":"KR","KW":"KW","KG":"KG","LA":"IN","LV":"LV","LB":"LB","LS":"LS","LR":"LR","LY":"EG","LT":"LT","LU":"FR","MG":"MG","MW":"MW","MY":"MY","ML":"ML","MR":"MR","MX":"US","MD":"MD","MN":"MN","ME":"ME","MA":"DZ","MZ":"MZ","MM":"IN","NA":"NA","NP":"IN","NL":"DE","NC":"AU","NZ":"AU","NI":"US","NE":"NE","NG":"NG","MK":"MK","NO":"GB","OM":"OM","PK":"PK","PS":"PS","PA":"US","PG":"AU","PY":"BR","PE":"BR","PH":"PH","PL":"PL","PT":"FR","PR":"PR","QA":"QA","RO":"RO","RU":"RU","RW":"RW","SA":"SA","SN":"SN","RS":"RS","SL":"SL","SK":"SK","SI":"SI","SB":"SB","SO":"SO","ZA":"ZA","SS":"SS","ES":"FR","LK":"IN","SD":"EG","SR":"SR","SE":"SE","CH":"DE","SY":"TR","TW":"JP","TJ":"TJ","TZ":"TZ","TH":"IN","TL":"TL","TG":"TG","TT":"TT","TN":"DZ","TR":"TR","TM":"TM","UG":"UG","UA":"UA","AE":"AE","GB":"GB","US":"US","UY":"BR","UZ":"UZ","VU":"VU","VE":"VE","VN":"IN","EH":"EH","YE":"YE","ZM":"ZM","ZW":"ZW"}'::jsonb, 'Day 7: Australian Empire unifies Oceania; Egypt captures Libya.', '2026-12-18T13:14:17.886Z'::timestamptz),
  (8, '{"AF":"AF","AL":"GR","DZ":"DZ","AO":"AO","AR":"AR","AM":"AM","AU":"AU","AT":"DE","AZ":"AZ","BS":"BS","BD":"IN","BY":"BY","BE":"FR","BZ":"BZ","BJ":"BJ","BT":"IN","BO":"BR","BA":"BA","BW":"BW","BR":"BR","BN":"BN","BG":"GR","BF":"BF","BI":"BI","KH":"IN","CM":"CM","CA":"CA","CF":"CF","TD":"TD","CL":"AR","CN":"CN","CO":"BR","CG":"CG","CD":"CD","CR":"US","CI":"CI","HR":"HR","CU":"US","CY":"TR","CZ":"DE","DK":"DE","DJ":"DJ","DO":"DO","EC":"BR","EG":"EG","SV":"SV","GQ":"GQ","ER":"ER","EE":"EE","SZ":"SZ","ET":"ET","FK":"FK","FJ":"AU","FI":"FI","FR":"FR","GA":"GA","GM":"GM","GE":"TR","DE":"DE","GH":"GH","GR":"GR","GL":"CA","GT":"US","GN":"GN","GW":"GW","GY":"BR","HT":"HT","HN":"US","HU":"HU","IS":"GB","IN":"IN","ID":"IN","IR":"IR","IQ":"IQ","IE":"GB","IL":"IL","IT":"FR","JM":"JM","JP":"JP","JO":"JO","KZ":"KZ","KE":"KE","KP":"KP","KR":"KR","KW":"KW","KG":"KG","LA":"IN","LV":"LV","LB":"LB","LS":"LS","LR":"LR","LY":"EG","LT":"LT","LU":"FR","MG":"MG","MW":"MW","MY":"IN","ML":"ML","MR":"MR","MX":"US","MD":"MD","MN":"MN","ME":"ME","MA":"DZ","MZ":"MZ","MM":"IN","NA":"NA","NP":"IN","NL":"DE","NC":"AU","NZ":"AU","NI":"US","NE":"NE","NG":"NG","MK":"GR","NO":"GB","OM":"OM","PK":"PK","PS":"PS","PA":"US","PG":"AU","PY":"BR","PE":"BR","PH":"PH","PL":"PL","PT":"FR","PR":"PR","QA":"QA","RO":"RO","RU":"RU","RW":"RW","SA":"SA","SN":"SN","RS":"RS","SL":"SL","SK":"SK","SI":"SI","SB":"SB","SO":"SO","ZA":"ZA","SS":"SS","ES":"FR","LK":"IN","SD":"EG","SR":"BR","SE":"SE","CH":"DE","SY":"TR","TW":"JP","TJ":"TJ","TZ":"TZ","TH":"IN","TL":"TL","TG":"TG","TT":"TT","TN":"DZ","TR":"TR","TM":"TM","UG":"UG","UA":"UA","AE":"AE","GB":"GB","US":"US","UY":"BR","UZ":"UZ","VU":"VU","VE":"BR","VN":"IN","EH":"EH","YE":"YE","ZM":"ZM","ZW":"ZW"}'::jsonb, 'Day 8: India crosses into Maritime Southeast Asia; Greece consolidates the Balkans.', '2026-12-19T13:14:17.886Z'::timestamptz),
  (9, '{"AF":"AF","AL":"GR","DZ":"DZ","AO":"AO","AR":"AR","AM":"AM","AU":"AU","AT":"DE","AZ":"AZ","BS":"BS","BD":"IN","BY":"RU","BE":"FR","BZ":"BZ","BJ":"BJ","BT":"IN","BO":"BR","BA":"BA","BW":"ZA","BR":"BR","BN":"BN","BG":"GR","BF":"BF","BI":"BI","KH":"IN","CM":"CM","CA":"CA","CF":"CF","TD":"TD","CL":"AR","CN":"CN","CO":"BR","CG":"CG","CD":"CD","CR":"US","CI":"CI","HR":"HR","CU":"US","CY":"TR","CZ":"DE","DK":"DE","DJ":"DJ","DO":"DO","EC":"BR","EG":"EG","SV":"SV","GQ":"GQ","ER":"ER","EE":"EE","SZ":"SZ","ET":"ET","FK":"FK","FJ":"AU","FI":"FI","FR":"FR","GA":"GA","GM":"GM","GE":"TR","DE":"DE","GH":"GH","GR":"GR","GL":"CA","GT":"US","GN":"GN","GW":"GW","GY":"BR","HT":"HT","HN":"US","HU":"HU","IS":"GB","IN":"IN","ID":"IN","IR":"IR","IQ":"IQ","IE":"GB","IL":"IL","IT":"FR","JM":"JM","JP":"JP","JO":"JO","KZ":"RU","KE":"KE","KP":"CN","KR":"KR","KW":"KW","KG":"KG","LA":"IN","LV":"LV","LB":"LB","LS":"LS","LR":"LR","LY":"EG","LT":"LT","LU":"FR","MG":"MG","MW":"MW","MY":"IN","ML":"ML","MR":"MR","MX":"US","MD":"MD","MN":"CN","ME":"ME","MA":"DZ","MZ":"MZ","MM":"IN","NA":"ZA","NP":"IN","NL":"DE","NC":"AU","NZ":"AU","NI":"US","NE":"NE","NG":"NG","MK":"GR","NO":"GB","OM":"OM","PK":"PK","PS":"PS","PA":"US","PG":"AU","PY":"BR","PE":"BR","PH":"PH","PL":"PL","PT":"FR","PR":"PR","QA":"QA","RO":"RO","RU":"RU","RW":"RW","SA":"SA","SN":"SN","RS":"RS","SL":"SL","SK":"SK","SI":"SI","SB":"SB","SO":"SO","ZA":"ZA","SS":"SS","ES":"FR","LK":"IN","SD":"EG","SR":"BR","SE":"SE","CH":"DE","SY":"TR","TW":"JP","TJ":"TJ","TZ":"TZ","TH":"IN","TL":"TL","TG":"TG","TT":"TT","TN":"DZ","TR":"TR","TM":"TM","UG":"UG","UA":"UA","AE":"AE","GB":"GB","US":"US","UY":"BR","UZ":"UZ","VU":"VU","VE":"BR","VN":"IN","EH":"EH","YE":"YE","ZM":"ZM","ZW":"ZA"}'::jsonb, 'Day 9: Eurasian giants stir as China, Russia, and South Africa expand rapidly.', '2026-12-20T13:14:17.886Z'::timestamptz),
  (10, '{"AF":"PK","AL":"GR","DZ":"DZ","AO":"AO","AR":"AR","AM":"TR","AU":"AU","AT":"DE","AZ":"TR","BS":"BS","BD":"IN","BY":"RU","BE":"FR","BZ":"BZ","BJ":"NG","BT":"IN","BO":"BR","BA":"BA","BW":"ZA","BR":"BR","BN":"BN","BG":"GR","BF":"BF","BI":"BI","KH":"IN","CM":"CM","CA":"CA","CF":"CF","TD":"TD","CL":"AR","CN":"CN","CO":"BR","CG":"CG","CD":"CD","CR":"US","CI":"CI","HR":"HR","CU":"US","CY":"TR","CZ":"DE","DK":"DE","DJ":"DJ","DO":"DO","EC":"BR","EG":"EG","SV":"SV","GQ":"GQ","ER":"ER","EE":"EE","SZ":"SZ","ET":"ET","FK":"FK","FJ":"AU","FI":"FI","FR":"FR","GA":"GA","GM":"GM","GE":"TR","DE":"DE","GH":"NG","GR":"GR","GL":"CA","GT":"US","GN":"GN","GW":"GW","GY":"BR","HT":"HT","HN":"US","HU":"HU","IS":"GB","IN":"IN","ID":"IN","IR":"PK","IQ":"TR","IE":"GB","IL":"IL","IT":"FR","JM":"JM","JP":"JP","JO":"JO","KZ":"RU","KE":"KE","KP":"CN","KR":"KR","KW":"KW","KG":"KG","LA":"IN","LV":"LV","LB":"LB","LS":"LS","LR":"LR","LY":"EG","LT":"LT","LU":"FR","MG":"MG","MW":"MW","MY":"IN","ML":"ML","MR":"MR","MX":"US","MD":"MD","MN":"CN","ME":"ME","MA":"DZ","MZ":"MZ","MM":"IN","NA":"ZA","NP":"IN","NL":"DE","NC":"AU","NZ":"AU","NI":"US","NE":"NE","NG":"NG","MK":"GR","NO":"GB","OM":"OM","PK":"PK","PS":"PS","PA":"US","PG":"AU","PY":"BR","PE":"BR","PH":"PH","PL":"PL","PT":"FR","PR":"PR","QA":"QA","RO":"RO","RU":"RU","RW":"RW","SA":"SA","SN":"SN","RS":"RS","SL":"SL","SK":"SK","SI":"SI","SB":"SB","SO":"SO","ZA":"ZA","SS":"SS","ES":"FR","LK":"IN","SD":"EG","SR":"BR","SE":"SE","CH":"DE","SY":"TR","TW":"JP","TJ":"TJ","TZ":"TZ","TH":"IN","TL":"TL","TG":"NG","TT":"TT","TN":"DZ","TR":"TR","TM":"TM","UG":"UG","UA":"UA","AE":"AE","GB":"GB","US":"US","UY":"BR","UZ":"UZ","VU":"VU","VE":"BR","VN":"IN","EH":"EH","YE":"YE","ZM":"ZM","ZW":"ZA"}'::jsonb, 'Day 10: Pakistan builds a Western Asian bloc ahead of its clash with India.', '2026-12-21T13:14:17.886Z'::timestamptz),
  (11, '{"AF":"PK","AL":"GR","DZ":"DZ","AO":"AO","AR":"AR","AM":"TR","AU":"AU","AT":"DE","AZ":"TR","BS":"US","BD":"IN","BY":"RU","BE":"FR","BZ":"US","BJ":"NG","BT":"IN","BO":"BR","BA":"BA","BW":"ZA","BR":"BR","BN":"BN","BG":"GR","BF":"BF","BI":"BI","KH":"IN","CM":"CM","CA":"CA","CF":"CF","TD":"TD","CL":"AR","CN":"CN","CO":"BR","CG":"CG","CD":"CD","CR":"US","CI":"CI","HR":"HR","CU":"US","CY":"TR","CZ":"DE","DK":"DE","DJ":"DJ","DO":"US","EC":"BR","EG":"EG","SV":"US","GQ":"GQ","ER":"ER","EE":"EE","SZ":"SZ","ET":"ET","FK":"FK","FJ":"AU","FI":"FI","FR":"FR","GA":"GA","GM":"GM","GE":"TR","DE":"DE","GH":"NG","GR":"GR","GL":"CA","GT":"US","GN":"GN","GW":"GW","GY":"BR","HT":"US","HN":"US","HU":"HU","IS":"GB","IN":"IN","ID":"IN","IR":"PK","IQ":"TR","IE":"GB","IL":"IL","IT":"FR","JM":"US","JP":"JP","JO":"JO","KZ":"RU","KE":"KE","KP":"CN","KR":"KR","KW":"SA","KG":"KG","LA":"IN","LV":"LV","LB":"LB","LS":"LS","LR":"LR","LY":"EG","LT":"LT","LU":"FR","MG":"MG","MW":"MW","MY":"IN","ML":"ML","MR":"MR","MX":"US","MD":"MD","MN":"CN","ME":"ME","MA":"DZ","MZ":"MZ","MM":"IN","NA":"ZA","NP":"IN","NL":"DE","NC":"AU","NZ":"AU","NI":"US","NE":"NE","NG":"NG","MK":"GR","NO":"GB","OM":"SA","PK":"PK","PS":"PS","PA":"US","PG":"AU","PY":"BR","PE":"BR","PH":"PH","PL":"PL","PT":"FR","PR":"PR","QA":"SA","RO":"RO","RU":"RU","RW":"RW","SA":"SA","SN":"SN","RS":"RS","SL":"SL","SK":"SK","SI":"SI","SB":"SB","SO":"SO","ZA":"ZA","SS":"SS","ES":"FR","LK":"IN","SD":"EG","SR":"BR","SE":"SE","CH":"DE","SY":"TR","TW":"JP","TJ":"TJ","TZ":"TZ","TH":"IN","TL":"TL","TG":"NG","TT":"TT","TN":"DZ","TR":"TR","TM":"TM","UG":"UG","UA":"UA","AE":"SA","GB":"GB","US":"US","UY":"BR","UZ":"UZ","VU":"VU","VE":"BR","VN":"IN","EH":"EH","YE":"SA","ZM":"ZM","ZW":"ZA"}'::jsonb, 'Day 11: USA unifies the Caribbean; Saudi Arabia claims the Arabian Peninsula.', '2026-12-22T13:14:17.886Z'::timestamptz),
  (12, '{"AF":"PK","AL":"GR","DZ":"DZ","AO":"AO","AR":"AR","AM":"TR","AU":"AU","AT":"DE","AZ":"TR","BS":"US","BD":"IN","BY":"RU","BE":"FR","BZ":"US","BJ":"NG","BT":"IN","BO":"BR","BA":"BA","BW":"ZA","BR":"BR","BN":"BN","BG":"GR","BF":"BF","BI":"BI","KH":"IN","CM":"CM","CA":"CA","CF":"CF","TD":"TD","CL":"AR","CN":"CN","CO":"BR","CG":"CG","CD":"CD","CR":"US","CI":"CI","HR":"DE","CU":"US","CY":"TR","CZ":"DE","DK":"DE","DJ":"EG","DO":"US","EC":"BR","EG":"EG","SV":"US","GQ":"GQ","ER":"EG","EE":"EE","SZ":"SZ","ET":"ET","FK":"FK","FJ":"AU","FI":"FI","FR":"FR","GA":"GA","GM":"GM","GE":"TR","DE":"DE","GH":"NG","GR":"GR","GL":"CA","GT":"US","GN":"GN","GW":"GW","GY":"BR","HT":"US","HN":"US","HU":"DE","IS":"GB","IN":"IN","ID":"IN","IR":"PK","IQ":"TR","IE":"GB","IL":"IL","IT":"FR","JM":"US","JP":"JP","JO":"JO","KZ":"RU","KE":"KE","KP":"CN","KR":"KR","KW":"SA","KG":"KG","LA":"IN","LV":"LV","LB":"LB","LS":"LS","LR":"LR","LY":"EG","LT":"LT","LU":"FR","MG":"MG","MW":"MW","MY":"IN","ML":"DZ","MR":"DZ","MX":"US","MD":"MD","MN":"CN","ME":"ME","MA":"DZ","MZ":"MZ","MM":"IN","NA":"ZA","NP":"IN","NL":"DE","NC":"AU","NZ":"AU","NI":"US","NE":"NE","NG":"NG","MK":"GR","NO":"GB","OM":"SA","PK":"PK","PS":"PS","PA":"US","PG":"AU","PY":"BR","PE":"BR","PH":"PH","PL":"DE","PT":"FR","PR":"PR","QA":"SA","RO":"RO","RU":"RU","RW":"RW","SA":"SA","SN":"SN","RS":"RS","SL":"SL","SK":"DE","SI":"DE","SB":"SB","SO":"SO","ZA":"ZA","SS":"EG","ES":"FR","LK":"IN","SD":"EG","SR":"BR","SE":"SE","CH":"DE","SY":"TR","TW":"JP","TJ":"TJ","TZ":"TZ","TH":"IN","TL":"TL","TG":"NG","TT":"TT","TN":"DZ","TR":"TR","TM":"TM","UG":"UG","UA":"UA","AE":"SA","GB":"GB","US":"US","UY":"BR","UZ":"UZ","VU":"VU","VE":"BR","VN":"IN","EH":"DZ","YE":"SA","ZM":"ZM","ZW":"ZA"}'::jsonb, 'Day 12: Central Europe falls to Germany; Egypt and Algeria expand across North Africa.', '2026-12-23T13:14:17.886Z'::timestamptz),
  (13, '{"AF":"PK","AL":"GR","DZ":"DZ","AO":"AO","AR":"AR","AM":"TR","AU":"AU","AT":"DE","AZ":"TR","BS":"US","BD":"IN","BY":"RU","BE":"FR","BZ":"US","BJ":"NG","BT":"IN","BO":"BR","BA":"BA","BW":"ZA","BR":"BR","BN":"IN","BG":"GR","BF":"BF","BI":"KE","KH":"IN","CM":"CM","CA":"CA","CF":"CF","TD":"TD","CL":"AR","CN":"CN","CO":"BR","CG":"CG","CD":"CD","CR":"US","CI":"CI","HR":"DE","CU":"US","CY":"TR","CZ":"DE","DK":"DE","DJ":"EG","DO":"US","EC":"BR","EG":"EG","SV":"US","GQ":"GQ","ER":"EG","EE":"SE","SZ":"ZA","ET":"ET","FK":"FK","FJ":"AU","FI":"SE","FR":"FR","GA":"GA","GM":"GM","GE":"TR","DE":"DE","GH":"NG","GR":"GR","GL":"CA","GT":"US","GN":"GN","GW":"GW","GY":"BR","HT":"US","HN":"US","HU":"DE","IS":"GB","IN":"IN","ID":"IN","IR":"PK","IQ":"TR","IE":"GB","IL":"IL","IT":"FR","JM":"US","JP":"JP","JO":"JO","KZ":"RU","KE":"KE","KP":"CN","KR":"KR","KW":"SA","KG":"KG","LA":"IN","LV":"SE","LB":"LB","LS":"ZA","LR":"LR","LY":"EG","LT":"SE","LU":"FR","MG":"MG","MW":"ZA","MY":"IN","ML":"DZ","MR":"DZ","MX":"US","MD":"MD","MN":"CN","ME":"ME","MA":"DZ","MZ":"ZA","MM":"IN","NA":"ZA","NP":"IN","NL":"DE","NC":"AU","NZ":"AU","NI":"US","NE":"NE","NG":"NG","MK":"GR","NO":"GB","OM":"SA","PK":"PK","PS":"PS","PA":"US","PG":"AU","PY":"BR","PE":"BR","PH":"IN","PL":"DE","PT":"FR","PR":"PR","QA":"SA","RO":"RO","RU":"RU","RW":"KE","SA":"SA","SN":"SN","RS":"RS","SL":"SL","SK":"DE","SI":"DE","SB":"SB","SO":"SO","ZA":"ZA","SS":"EG","ES":"FR","LK":"IN","SD":"EG","SR":"BR","SE":"SE","CH":"DE","SY":"TR","TW":"JP","TJ":"TJ","TZ":"KE","TH":"IN","TL":"IN","TG":"NG","TT":"TT","TN":"DZ","TR":"TR","TM":"TM","UG":"KE","UA":"UA","AE":"SA","GB":"GB","US":"US","UY":"BR","UZ":"UZ","VU":"VU","VE":"BR","VN":"IN","EH":"DZ","YE":"SA","ZM":"ZA","ZW":"ZA"}'::jsonb, 'Day 13: Nordic & East African consolidations set the stage for Day 14''s Mega Clashes!', '2026-12-24T13:14:17.886Z'::timestamptz)
ON CONFLICT (day_number) DO UPDATE SET conquered_map_state = EXCLUDED.conquered_map_state, summary_text = EXCLUDED.summary_text;

COMMIT;
