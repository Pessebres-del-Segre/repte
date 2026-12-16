import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { routes } from './app.routes';
import { NadalComponent } from './nadal/nadal.component';
import { AdminComponent } from './nadal/admin.component';

describe('Refranys de Nadal', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({providers: [provideRouter(routes)]});
    spyOn(window, 'fetch').and.resolveTo(new Response('{"shops":[],"year":2026}'));
  });

  it('obre una ronda de tres opcions des de la botiga sense demanar un compte', async () => {
    const harness = await RouterTestingHarness.create();
    const game = await harness.navigateByUrl('/juga/abc', NadalComponent);
    expect(game.entity).toBe('abc');
    expect(new Set(game.endings).size).toBe(3);
    expect(game.endings).toContain(game.question[1]);
    expect(harness.routeNativeElement?.querySelectorAll('.option').length).toBe(3);
  });

  it('demana una clau abans de mostrar el panell', async () => {
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/admin', AdminComponent);
    expect(harness.routeNativeElement?.querySelector('input[type=password]')).toBeTruthy();
    expect(window.fetch).not.toHaveBeenCalled();
  });
});
