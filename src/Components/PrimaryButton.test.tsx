import { vi } from "vitest";
import { fireEvent, render, screen } from '@testing-library/react';
import { BrowserRouter, createPath, MemoryRouter, useLocation } from 'react-router-dom';
import PrimaryButton from './PrimaryButton';

afterEach(() => {
    window.history.replaceState(null, '', '/');
});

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

test('standalone section links preserve the GitHub Pages repository path', () => {
    window.history.replaceState(null, '', '/website/');
    render(<><PrimaryButton title="Read more" href="#about" /><div id="about" /></>);
    const target = document.getElementById('about')!;
    target.scrollIntoView = vi.fn();
    fireEvent.click(screen.getByRole('link', { name: 'Read more' }));
    expect(target.scrollIntoView).toHaveBeenCalledWith({ behavior: 'smooth', block: 'start' });
    expect(window.location.pathname).toBe('/website/');
    expect(window.location.hash).toBe('#about');
});

function CurrentLocation() {
    const location = useLocation();
    return <output aria-label="Router location">{createPath(location)} {location.key}</output>;
}

test('routed section clicks replace the browser entry without losing its metadata, basename or query', () => {
    const state = { idx: 3, key: 'before', usr: { source: 'resume' } };
    window.history.replaceState(state, '', '/website/?ref=shared#home');
    const entryCount = window.history.length;
    render(<BrowserRouter basename="/website/">
        <PrimaryButton title="Read more" href="#about" />
        <div id="about" />
        <CurrentLocation />
    </BrowserRouter>);
    const scroll = vi.fn();
    document.getElementById('about')!.scrollIntoView = scroll;

    fireEvent.click(screen.getByRole('link', { name: 'Read more' }));

    expect(scroll).toHaveBeenCalledExactlyOnceWith({ behavior: 'smooth', block: 'start' });
    expect(window.location.pathname + window.location.search + window.location.hash).toBe('/website/?ref=shared#about');
    expect(window.history.length).toBe(entryCount);
    expect(window.history.state).toEqual({ ...state, key: expect.any(String) });
    expect(screen.getByLabelText('Router location')).toHaveTextContent(`/?ref=shared#about ${window.history.state.key}`);
});

test.each(['#missing', '#about'])('a routed link without a scrollable section stays on the current entry: %s', href => {
    render(<MemoryRouter initialEntries={[{ pathname: '/', search: '?ref=shared', hash: '#home', key: 'start' }]}>
        <PrimaryButton title="Unavailable" href={href} />
        <CurrentLocation />
    </MemoryRouter>);
    fireEvent.click(screen.getByRole('link', { name: 'Unavailable' }));
    expect(screen.getByLabelText('Router location')).toHaveTextContent('/?ref=shared#home start');
});
