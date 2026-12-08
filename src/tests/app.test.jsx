import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom/vitest';
import App from '../App';
import api from '../services/api';

vi.mock('../services/api', () => ({
  default: {
    get: vi.fn(),
    post: vi.fn(),
    patch: vi.fn(),
  },
  API_BASE_URL: 'http://localhost:5000/api/v1',
  getApiErrorMessage: (err, fallback) => err?.message || fallback,
}));

describe('JOYFULL HITECH TRAVELS Public Frontend', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    api.get.mockImplementation((url) => {
      if (url.includes('/site-config')) {
        return Promise.resolve({
          data: {
            data: {
              settings: {
                companyName: 'JOYFULL HITECH TRAVELS',
                tagline: 'DREAM - PLAN - TRAVEL',
                phoneDisplay: '+91 96763 17919',
                phoneTel: '+919676317919',
                whatsappNumber: '919676317919',
                email: 'hitechtravelagency@yahoo.com',
              },
              banners: [],
              testimonials: [],
              faqs: [{ _id: '1', question: 'What services do you offer?', answer: 'Domestic & international tours.' }],
            },
          },
        });
      }
      if (url.includes('/destinations')) {
        return Promise.resolve({
          data: {
            data: [
              { _id: 'd1', name: 'Kashmir', slug: 'kashmir', country: 'India', isDomestic: true, summary: 'Mountain lakes', coverImage: { url: '/images/destinations/kashmir.jpg' } },
            ],
          },
        });
      }
      if (url.includes('/packages')) {
        return Promise.resolve({
          data: {
            data: [
              {
                _id: 'p1',
                title: 'Kashmir Paradise Valley Escape',
                slug: 'kashmir-paradise-valley-escape',
                category: 'Domestic Tours',
                durationDays: 6,
                durationNights: 5,
                price: 28999,
                discountedPrice: 24999,
                isFeatured: true,
                coverImage: { url: '/images/destinations/kashmir.jpg' },
              },
            ],
          },
        });
      }
      return Promise.resolve({ data: { data: [] } });
    });
  });

  it('renders homepage hero, dynamic destinations, and featured packages', async () => {
    render(<App />);
    await waitFor(
      () => {
        expect(screen.getByText(/Our Expertise\./i)).toBeInTheDocument();
      },
      { timeout: 6000 }
    );
    expect(screen.getAllByText(/Kashmir/i).length).toBeGreaterThan(0);
    expect(screen.getByText(/Kashmir Paradise Valley Escape/i)).toBeInTheDocument();
  });
});
