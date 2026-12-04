import React from 'react';
import { Select } from './Select';
import { COUNTRIES } from '@/shared/constants/location';
import { useTranslations, useLocale } from 'next-intl';

export interface CountryCitySelectProps {
  country?: string;
  city?: string;
  countryCode?: string;
  cityName?: string;
  onCountryChange: (country: string) => void;
  onCityChange: (city: string) => void;
  countryLabel?: string;
  cityLabel?: string;
  allCountriesOptionLabel?: string;
  allCitiesOptionLabel?: string;
  className?: string;
  disabled?: boolean;
  countryError?: string;
  cityError?: string;
}

export const CountryCitySelect: React.FC<CountryCitySelectProps> = ({
  country,
  city,
  countryCode,
  cityName,
  onCountryChange,
  onCityChange,
  countryLabel,
  cityLabel,
  allCountriesOptionLabel,
  allCitiesOptionLabel,
  className,
  disabled = false,
  countryError,
  cityError,
}) => {
  const t = useTranslations();
  const locale = useLocale();
  const dir = locale === 'ar' ? 'rtl' : 'ltr';
  const resolvedAllCountries =
    allCountriesOptionLabel ?? t('common.allCountries');
  const resolvedAllCities = allCitiesOptionLabel ?? t('common.allCities');
  const getLocationKey = (value: string) =>
    value
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '_')
      .replace(/^_|_$/g, '');
  const getLocationLabel = (type: 'countries' | 'cities', value: string) =>
    t(`locations.${type}.${getLocationKey(value)}`);

  const selectedCountry = country ?? countryCode ?? '';
  const selectedCity = city ?? cityName ?? '';

  const activeCountry = COUNTRIES.find((c) => c.name === selectedCountry);
  const cities = activeCountry ? activeCountry.cities : [];

  const countryOptions = [
    { label: resolvedAllCountries, value: '' },
    ...COUNTRIES.map((c) => ({
      label: getLocationLabel('countries', c.name),
      value: c.name,
    })),
  ];

  const cityOptions = [
    { label: resolvedAllCities, value: '' },
    ...cities.map((c) => ({ label: getLocationLabel('cities', c), value: c })),
  ];

  return (
    <React.Fragment>
      <Select
        dir={dir}
        label={countryLabel}
        value={selectedCountry}
        options={countryOptions}
        disabled={disabled}
        onChange={(e) => onCountryChange(e.target.value)}
        className={className}
        error={countryError}
      />
      <Select
        dir={dir}
        label={cityLabel}
        value={selectedCity}
        options={cityOptions}
        disabled={disabled || !selectedCountry || cities.length === 0}
        onChange={(e) => onCityChange(e.target.value)}
        className={className}
        error={cityError}
      />
    </React.Fragment>
  );
};
