import { PendingEffectRegistry } from '@civ-clone/core-pending-effect';
import { RuleRegistry } from '@civ-clone/core-rule/RuleRegistry';
import { TerrainFeatureRegistry } from '@civ-clone/core-terrain-feature/TerrainFeatureRegistry';
import { Turn } from '@civ-clone/core-turn-based-game/Turn';
import DelayedAction from '@civ-clone/core-unit/DelayedAction';
import Grassland from '@civ-clone/base-terrain-grassland/Grassland';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
export declare const COMPLETE = 'base-unit-action-clear-swamp:complete';
export declare class ClearSwamp extends DelayedAction {
  static readonly result: typeof Grassland;
  /**
   * `terrainFeatureRegistry` is no longer used: the rule set's `TerrainChanged`
   * rules move the square's features. It stays so the signature doesn't change.
   */
  constructor(
    from: Tile,
    to: Tile,
    unit: Unit,
    ruleRegistry?: RuleRegistry,
    terrainFeatureRegistry?: TerrainFeatureRegistry,
    turn?: Turn,
    pendingEffects?: PendingEffectRegistry
  );
  perform(): void;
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
  static complete(action: ClearSwamp): void;
}
export default ClearSwamp;
