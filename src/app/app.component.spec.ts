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

  for (const correct of [true, false]) {
    it('demana una resposta i permet continuar ' + (correct ? 'amb encert' : 'amb error'), async () => {
      spyOn(Storage.prototype, 'setItem');
      const harness = await RouterTestingHarness.create();
      const game = await harness.navigateByUrl('/juga/abc', NadalComponent);
      const menu = () => harness.routeNativeElement?.querySelector('nav');
      expect(menu()).toBeNull();
      await game.top();
      game.skipVote();
      expect(game.page).toBe('game');
      expect(game.finished).toBeFalse();
      const choices = [1,2,3,4].map(id => ({id, text: 'Frase ' + id}));
      (window.fetch as jasmine.Spy).and.callFake(async (url: string) =>
        new Response(JSON.stringify(url.endsWith('/ballot') ? {choices, token: 'test'} : {})));
      await game.play(game.question[correct ? 1 : 2]);
      harness.detectChanges();
      expect(menu()).toBeNull();
      expect(harness.routeNativeElement?.querySelectorAll('.option').length).toBe(4);
      if (correct) await game.vote(2);
      else game.skipVote();
      harness.detectChanges();
      expect(menu()).toBeTruthy();
      expect(game.voted).toBe(correct ? 'Frase 2' : '');
      await harness.navigateByUrl('/juga/def', NadalComponent);
      expect(menu()).toBeNull();
      expect(game.answer).toBe('');
    });
  }

  it('demana una clau abans de mostrar el panell', async () => {
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/admin', AdminComponent);
    expect(harness.routeNativeElement?.querySelector('input[type=password]')).toBeTruthy();
    expect(window.fetch).not.toHaveBeenCalled();
  });
});
