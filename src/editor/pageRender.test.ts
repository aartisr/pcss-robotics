import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import React from 'react';
import { renderToString } from 'react-dom/server';
import { Render, type Data } from '@puckeditor/core';
import { createPageConfig } from './config';
import { TeamSection } from '../components/TeamSection';
import { INITIAL_TEAM_ROSTER } from '../data/teamRosterData';

const PAGE_IDS = ['home', 'robots', 'research', 'simulator', 'team', 'outreach', 'arcade', 'sponsors'] as const;

test('every JSON page renders through Puck with the application React instance', () => {
  const config = createPageConfig(() => {});
  for (const id of PAGE_IDS) {
    const data = JSON.parse(readFileSync(new URL(`../../templates/${id}.json`, import.meta.url), 'utf8')) as Data;
    const html = renderToString(React.createElement(Render, { config, data }));
    assert.match(html, /<section/, `${id} should render page content`);
  }
});

test('each page has one editable page heading and a useful next step', () => {
  for (const id of PAGE_IDS) {
    const data = JSON.parse(readFileSync(new URL(`../../templates/${id}.json`, import.meta.url), 'utf8')) as Data;
    const headings = data.content.filter(block => block.type === 'Hero' || block.type === 'SectionIntro' && block.props.level === 'h1');
    assert.equal(headings.length, 1, `${id} should have one editable page heading`);
    if (id !== 'sponsors') assert.ok(data.content.some(block => block.type === 'Callout'), `${id} should offer a next step`);
  }
});

test('team roster uses published member data instead of a browser-local roster', () => {
  const roster = [{ ...INITIAL_TEAM_ROSTER[0], name: 'Edited team member' }];
  const html = renderToString(React.createElement(TeamSection, { roster }));
  assert.match(html, /Edited team member/);
  assert.doesNotMatch(html, /Add student/);
  assert.doesNotMatch(html, /Add mentor|Planning tools|Apparel planning|Local planning notes|Export all/);
  assert.match(html, /Search students by name or focus/);
  assert.match(html, /Filter by grade or division/);
});

test('robots page body is editable JSON blocks', () => {
  const page = JSON.parse(readFileSync(new URL('../../templates/robots.json', import.meta.url), 'utf8')) as Data;
  assert.deepEqual(page.content.map(block => block.type), ['SectionIntro', 'EngineeringTopic', 'EngineeringTopic', 'EngineeringTopic', 'InsetNote', 'Callout']);
  const html = renderToString(React.createElement(Render, { config: createPageConfig(() => {}), data: page }));
  assert.match(html, /How a robot moves/);
  assert.match(html, /Test turning, stopping, and repeatability/);
  assert.match(html, /choose one game task/);
});
