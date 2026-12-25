import { vi } from "vitest";
import type { PropsWithChildren } from "react";
import { fireEvent, render, screen } from '@testing-library/react';
import ProjectsPage from './ProjectsPage';
import projects from '../data/projects';

vi.mock('../hooks/useProjectPlayback', () => ({ default: () => ({ ref: { current: null }, running: false, time: 0 }) }));

vi.mock('../Components/AnimatedSection', () => ({ default: ({ children }: PropsWithChildren) => children }));

test('category buttons show matching projects and All restores the list', () => {
    render(<ProjectsPage />);
    const trackMoney = () => screen.queryByRole('heading', { name: 'Track My Money' });
    const spaceX = () => screen.queryByRole('heading', { name: 'SpaceX Falcon 9 First Stage Landing Prediction' });
    expect(trackMoney()).toBeInTheDocument();
    expect(spaceX()).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'All' })).toHaveAttribute('aria-pressed', 'true');
    fireEvent.click(screen.getByRole('button', { name: 'Machine Learning' }));
    expect(trackMoney()).not.toBeInTheDocument();
    expect(spaceX()).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Machine Learning' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('button', { name: 'All' })).toHaveAttribute('aria-pressed', 'false');
    fireEvent.click(screen.getByRole('button', { name: 'React Native / App Development' }));
    expect(trackMoney()).toBeInTheDocument();
    expect(spaceX()).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'All' }));
    expect(trackMoney()).toBeInTheDocument();
    expect(spaceX()).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'All' })).toHaveAttribute('aria-pressed', 'true');
});

test('each project image and title share one link to the correct destination', () => {
    render(<ProjectsPage />);
    const destinations = [
        'https://play.google.com/store/apps/details?id=com.ksk_expense_manager',
        'https://github.com/mallireddy09/IBM-Applied-Data-Science-Capstone-Project/tree/main/IBM-Data-Science-Capstone-SpaceX-main',
    ];
    expect(projects).toHaveLength(destinations.length);
    for (const [index, project] of projects.entries()) {
        const link = screen.getByRole('link', { name: `${project.title} (opens in a new tab)` });
        expect(link).not.toHaveAttribute('aria-label');
        expect(link.querySelector('.visually-hidden')).toHaveTextContent('(opens in a new tab)');
        expect(link).toHaveAttribute('href', destinations[index]);
        expect(link).toHaveAttribute('target', '_blank');
        expect(link).toHaveAttribute('rel', 'noopener noreferrer');
        expect(link.querySelector('.project-preview')).toHaveAttribute('data-preview', project.preview.kind);
        expect(link.querySelector('.project-preview')).toHaveAttribute('aria-hidden', 'true');
        expect(link.querySelector('button, [role="button"], a, [tabindex]')).toBeNull();
        if (project.preview.kind === 'rocket') {
            const backdrop = link.querySelector('.flight-backdrop');
            const rocket = link.querySelector('.rocket-cutout');
            expect(backdrop).toHaveAttribute('src', project.preview.image);
            expect(backdrop?.getAttribute('src')).toMatch(/\/images\/3d\/spacex-pad-live\.webp$/);
            expect(rocket?.getAttribute('src')).toMatch(/\/images\/3d\/spacex-rocket-live\.webp$/);
            expect(backdrop).toHaveAttribute('loading', 'lazy');
            expect(rocket).toHaveAttribute('loading', 'lazy');
        } else {
            expect(link.querySelector('.finance-scene')).toBeInTheDocument();
        }
        expect(link.querySelector('h3')).toHaveTextContent(project.title);
        expect(Array.from(link.children).map(child => child.tagName)).toEqual(['DIV', 'H3', 'SPAN']);
    }
    expect(screen.queryByText('View on Google Play')).not.toBeInTheDocument();
    expect(screen.queryByText('View on GitHub')).not.toBeInTheDocument();
});
