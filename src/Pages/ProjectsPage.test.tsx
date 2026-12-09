import { vi } from "vitest";
import type { PropsWithChildren } from "react";
import { fireEvent, render, screen, within } from '@testing-library/react';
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

test('case studies state provenance, label simulations, and link to their sources', () => {
    render(<ProjectsPage />);
    const cards = screen.getAllByRole('article');
    expect(cards).toHaveLength(projects.length);
    for (const [index, project] of projects.entries()) {
        const card = within(cards[index]);
        expect(cards[index]).toHaveAccessibleName(project.title);
        expect(card.getByText(project.type)).toBeInTheDocument();
        expect(card.getByText(/preview is a simulation with sample data, not a live (financial account|flight feed)\./)).toBeInTheDocument();
        expect(card.getByText(project.summary)).toBeInTheDocument();
        for (const result of project.results) expect(card.getByText(result)).toBeInTheDocument();
        expect(within(card.getByRole('list', { name: `${project.title} technology stack` })).getAllByRole('listitem')).toHaveLength(project.stack.length);
        const source = card.getByRole('link', { name: `${project.linkLabel} (opens in a new tab)` });
        expect(source).toHaveAttribute('href', project.url);
        expect(source).toHaveAttribute('rel', 'noopener noreferrer');
    }
    const flow = screen.getByRole('list', { name: 'SpaceX Falcon 9 First Stage Landing Prediction data flow' });
    expect(within(flow).getAllByRole('listitem').map(step => step.textContent)).toEqual(projects[0].flow);
    expect(screen.queryByRole('list', { name: 'Track My Money data flow' })).not.toBeInTheDocument();
});

test('project filter buttons are labeled as one group', () => {
    render(<ProjectsPage />);
    const group = screen.getByRole('group', { name: 'Filter projects by category' });
    expect(within(group).getAllByRole('button').map(button => button.textContent)).toEqual(['All', 'Machine Learning', 'React Native / App Development']);
});

test('each project image and title share one link to the correct destination', () => {
    render(<ProjectsPage />);
    const destinations = [
        'https://github.com/mallireddy09/IBM-Applied-Data-Science-Capstone-Project/tree/main/IBM-Data-Science-Capstone-SpaceX-main',
        'https://play.google.com/store/apps/details?id=com.ksk_expense_manager',
    ];
    expect(projects).toHaveLength(destinations.length);
    for (const [index, project] of projects.entries()) {
        const link = screen.getByRole('link', { name: project.title });
        expect(link).toHaveAttribute('href', destinations[index]);
        expect(link).toHaveAttribute('target', '_blank');
        expect(link).toHaveAttribute('rel', 'noopener noreferrer');
        expect(link.querySelector('.project-preview')).toHaveAttribute('data-preview', project.preview.kind);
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
        expect(Array.from(link.children).map(child => child.tagName)).toEqual(['DIV', 'H3']);
    }
    expect(screen.queryByText('View on Google Play')).not.toBeInTheDocument();
    expect(screen.queryByText('View on GitHub')).not.toBeInTheDocument();
});
