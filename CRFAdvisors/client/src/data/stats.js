// Company stats shown on the home, service, /about and /clients pages.
// Change a figure here and every page picks it up.
import { CLIENT_COUNT } from './clients'

export const INSTITUTIONS_SERVED = `${CLIENT_COUNT}+`

// Size range of loan portfolios reviewed (not client asset size).
export const PORTFOLIO_RANGE = '$10M–$15B'

// The team's combined banking experience. Always label it "combined": the
// firm itself dates from 2010.
export const COMBINED_YEARS = '50+'

export const STAT_ITEMS = [
  { label: 'Institutions served', value: INSTITUTIONS_SERVED },
  { label: 'Portfolios reviewed', value: PORTFOLIO_RANGE },
  { label: 'Years of combined banking experience', value: COMBINED_YEARS },
]
