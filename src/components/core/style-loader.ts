// Globals
import { ApplicationRef, EnvironmentInjector, Type, createComponent, inject } from '@angular/core';

const loaded = new WeakMap<ApplicationRef, Set<Type<unknown>>>();

/**
 * Attaches the styles of `component` to the application, once.
 *
 * Directives cannot declare styles, so a directive that needs CSS (`acInput`, for example) keeps
 * it in a tiny template-less component and calls this from its constructor. The stylesheet is
 * then bundled only with apps that use the directive and inserted a single time, however many
 * instances exist. Must be called in an injection context.
 */
export function loadStyles(component: Type<unknown>) {
  const appRef = inject(ApplicationRef);
  const styles = loaded.get(appRef) ?? new Set();

  if (styles.has(component)) {
    return;
  }

  loaded.set(appRef, styles.add(component));
  const componentRef = createComponent(component, {
    environmentInjector: inject(EnvironmentInjector),
  });

  appRef.onDestroy(() => {
    styles.delete(component);
    componentRef.destroy();
  });
}
