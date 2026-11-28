import { describe, expect, it } from 'vitest';
import { loginSchema, projectSchema, registerSchema, taskSchema, validate } from './schemas';

describe('validation schemas', () => {
	it('validates login', () => {
		expect(validate(loginSchema, { email: 'demo@flowboard.app', password: 'x' }).ok).toBe(true);
		const bad = validate(loginSchema, { email: 'nope', password: '' });
		expect(bad.ok).toBe(false);
		if (!bad.ok) {
			expect(bad.errors.email).toBeDefined();
			expect(bad.errors.password).toBeDefined();
		}
	});

	it('requires matching, strong passwords and accepted terms on register', () => {
		const base = { name: 'Jane Doe', email: 'jane@example.com', password: 'Secret123', confirmPassword: 'Secret123', acceptTerms: true };
		expect(validate(registerSchema, base).ok).toBe(true);
		const mismatch = validate(registerSchema, { ...base, confirmPassword: 'Other123' });
		expect(!mismatch.ok && mismatch.errors.confirmPassword).toBe('Passwords do not match');
		expect(validate(registerSchema, { ...base, password: 'weak', confirmPassword: 'weak' }).ok).toBe(false);
		expect(validate(registerSchema, { ...base, acceptTerms: false }).ok).toBe(false);
	});

	it('rejects a project deadline before its start date', () => {
		const r = validate(projectSchema, {
			name: 'Valid name',
			description: '',
			status: 'active',
			priority: 'high',
			startDate: '2026-11-20',
			dueDate: '2026-11-01',
			color: '#4f46e5',
			memberIds: ['m_alex']
		});
		expect(!r.ok && r.errors.dueDate).toBeTruthy();
	});

	it('validates tasks', () => {
		const ok = validate(taskSchema, { title: 'Write docs', description: '', projectId: 'p1', status: 'todo', priority: 'low', assigneeId: null, dueDate: null, labels: ['docs'] });
		expect(ok.ok).toBe(true);
		const bad = validate(taskSchema, { title: 'x', description: '', projectId: '', status: 'nope', priority: 'low', assigneeId: null, dueDate: '18/11/2026', labels: [] });
		expect(bad.ok).toBe(false);
		if (!bad.ok) expect(Object.keys(bad.errors)).toEqual(expect.arrayContaining(['title', 'projectId', 'status', 'dueDate']));
	});
});
