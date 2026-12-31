import ClearSwamp from '../ClearSwamp';
import DelayedAction from '@civ-clone/core-unit/DelayedAction';
import Effect from '@civ-clone/core-rule/Effect';
import MovementCost from '@civ-clone/core-unit/Rules/MovementCost';
import {
  PendingEffectRegistry,
  instance as defaultPendingEffects,
} from '@civ-clone/core-pending-effect';
import Player from '@civ-clone/core-player/Player';
import RuleRegistry from '@civ-clone/core-rule/RuleRegistry';
import Terrain from '@civ-clone/core-terrain/Terrain';
import Tile from '@civ-clone/core-world/Tile';
import Turn from '@civ-clone/core-turn-based-game/Turn';
import Unit from '@civ-clone/core-unit/Unit';
import World from '@civ-clone/core-world/World';
import { expect } from 'chai';

describe('what ClearSwamp leaves to be finished', (): void => {
  it('should be kept in the game it is given, not the default one', (): void => {
    const rules = new RuleRegistry(),
      pendingEffects = new PendingEffectRegistry(),
      tile = new Tile(0, 0, new Terrain(), null as unknown as World, rules),
      unit = new Unit(null, new Player(rules), tile, rules);

    rules.register(new MovementCost(new Effect((): number => 3)));

    const action: DelayedAction = new ClearSwamp(
      tile,
      tile,
      unit,
      rules,
      undefined,
      new Turn(),
      pendingEffects
    );

    (action.perform as () => void)();

    expect(pendingEffects.getByTarget(unit)).to.have.lengthOf(1);
    expect(defaultPendingEffects.getByTarget(unit)).to.have.lengthOf(0);
  });
});
