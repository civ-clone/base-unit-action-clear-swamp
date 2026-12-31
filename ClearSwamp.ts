import { BusyContext } from '@civ-clone/core-unit/BusyRegistry';
import {
  PendingEffectRegistry,
  instance as pendingEffectRegistryInstance,
} from '@civ-clone/core-pending-effect';
import {
  RuleRegistry,
  instance as ruleRegistryInstance,
} from '@civ-clone/core-rule/RuleRegistry';
import {
  TerrainFeatureRegistry,
  instance as terrainFeatureRegistryInstance,
} from '@civ-clone/core-terrain-feature/TerrainFeatureRegistry';
import {
  Turn,
  instance as turnInstance,
} from '@civ-clone/core-turn-based-game/Turn';
import ClearingSwamp from './Rules/ClearingSwamp';
import DelayedAction from '@civ-clone/core-unit/DelayedAction';
import Moved from '@civ-clone/core-unit/Rules/Moved';
import MovementCost from '@civ-clone/core-unit/Rules/MovementCost';
import Grassland from '@civ-clone/base-terrain-grassland/Grassland';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
import registerDelayedAction from '@civ-clone/core-unit/registerDelayedAction';
import Feature from '@civ-clone/core-terrain-feature/Rules/Feature';
import Shield from '@civ-clone/base-terrain-feature-shield/Shield';

export const COMPLETE = 'base-unit-action-clear-swamp:complete';

export class ClearSwamp extends DelayedAction {
  // The terrain finishing leaves behind, used by `complete` and read by the UI to show what the action will do. Static
  //  because a public instance member would make the class unassignable to `Action` (see `complete`).
  static readonly result = Grassland;

  /**
   * `terrainFeatureRegistry` is no longer used: the rule set's `TerrainChanged`
   * rules move the square's features. It stays so the signature doesn't change.
   */
  constructor(
    from: Tile,
    to: Tile,
    unit: Unit,
    ruleRegistry: RuleRegistry = ruleRegistryInstance,
    terrainFeatureRegistry: TerrainFeatureRegistry = terrainFeatureRegistryInstance,
    turn: Turn = turnInstance,
    pendingEffects: PendingEffectRegistry = pendingEffectRegistryInstance
  ) {
    super(from, to, unit, ruleRegistry, turn, pendingEffects);
  }

  perform(): void {
    const [moveCost]: number[] = this.ruleRegistry()
      .process(MovementCost, this.unit(), this)
      .sort((a: number, b: number): number => b - a);

    super.perform(moveCost, COMPLETE, ClearingSwamp);

    this.ruleRegistry().process(Moved, this.unit(), this);
  }

  /**
   * What finishing does: the new terrain rolls for a Shield (`Feature`), the
   * square takes it, and its tile's rules (`TerrainChanged`) decide what
   * follows it onto the new terrain.
   *
   * This was the closure passed to `perform`, bound to `this`. Converting it
   * to a `PendingEffect` handler first moved it to module scope, where `this`
   * is gone, and the registries became `…Instance` singletons — invisible in
   * the game, which uses the singletons, and wrong everywhere else. A method
   * keeps the original body — `this` read as `action` — and
   * `registerDelayedAction` hands the handler the action that was performed,
   * so this runs on that one.
   *
   * Static, because an instance method would not compile: a new public member
   * makes this class unassignable to `Action` (`DataObject._keys:
   * (keyof this)[]`), and it is passed as one to `MovementCost` and `Moved`.
   * A static method does not change `keyof this`.
   */
  static complete(action: ClearSwamp): void {
    const terrain = new ClearSwamp.result();

    // The new square rolls for a Shield, as before. What follows the square onto its new terrain (its old features)
    //  is the rule set's `TerrainChanged` rules' to decide.
    action.ruleRegistry().process(Feature, Shield, terrain);

    action.from().setTerrain(terrain);
  }
}

// Registered here rather than passed to `perform` as a closure: a closure
// cannot be written to a file, which is why a unit part-way through this could
// not be saved. The behaviour itself stays on the action, in `complete()`.
registerDelayedAction({
  BusyRule: ClearingSwamp,
  handler: COMPLETE,
  // Built from the game the unit is loaded into, so finishing after a load writes where that game looks
  //  (civ-clone/web-renderer#248).
  action: (unit: Unit, context: BusyContext) =>
    new ClearSwamp(
      unit.tile(),
      unit.tile(),
      unit,
      context.rules,
      (context as { terrainFeatures?: TerrainFeatureRegistry }).terrainFeatures,
      context.turn,
      context.pendingEffects
    ),
  complete: (unit, pendingEffect, action) => ClearSwamp.complete(action),
});

export default ClearSwamp;
