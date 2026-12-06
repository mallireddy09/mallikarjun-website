import { vi } from "vitest";
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, useLocation } from 'react-router-dom';
import PrimaryButton from './PrimaryButton';

test('the resume preview link follows the router basename and navigates without a dialog', () => {
    function CurrentPath() {
        return <output aria-label="Current path">{useLocation().pathname}</output>;
    }
    render(<MemoryRouter basename="/portfolio" initialEntries={["/portfolio/"]}>
        <PrimaryButton title="Resume" iconOnly preview={{ kind: "resume" }} />
        <CurrentPath />
    </MemoryRouter>);
    const link = screen.getByRole('link', { name: 'Resume' });
    expect(link).toHaveAttribute('href', '/portfolio/resume/');
    expect(link).not.toHaveAttribute('aria-haspopup');
    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();
    fireEvent.click(link);
    expect(screen.getByLabelText('Current path')).toHaveTextContent('/resume/');
});

test('section links preserve the GitHub Pages repository path', () => {
    window.history.replaceState(null, '', '/website/');
    render(<><PrimaryButton title="Read more" href="#about" /><div id="about" /></>);
    const target = document.getElementById('about')!;
    target.scrollIntoView = vi.fn();
    fireEvent.click(screen.getByRole('link', { name: 'Read more' }));
    expect(target.scrollIntoView).toHaveBeenCalledWith({ behavior: 'smooth', block: 'start' });
    expect(window.location.pathname).toBe('/website/');
    expect(window.location.hash).toBe('#about');
    window.history.replaceState(null, '', '/');
});
