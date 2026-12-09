import * as ecs from '@8thwall/ecs'

type MarkerPose = {
  name: string
  position: {x: number; y: number; z: number}
  rotation: {x: number; y: number; z: number; w: number}
  scale: number
}

ecs.registerComponent({
  name: 'Anchor Splat on Marker',
  schema: {imageTargetName: ecs.string},
  schemaDefaults: {imageTargetName: 'marker'},
  stateMachine: ({world, eid, schemaAttribute}) => {
    let trackingNormal = false
    let visible = false

    const updateAnchor = ({data}: {data: unknown}) => {
      const {name, position, rotation, scale} = data as MarkerPose
      if (!trackingNormal || name !== schemaAttribute.get(eid).imageTargetName) {
        return
      }

      // Keep correcting against the physical marker while it is visible.
      // When it leaves the frame, the scene-root anchor keeps the last pose.
      world.setPosition(eid, position.x, position.y, position.z)
      world.setQuaternion(eid, rotation.x, rotation.y, rotation.z, rotation.w)
      world.setScale(eid, scale, scale, scale)
      if (!visible) {
        ecs.Hidden.remove(world, eid)
        visible = true
      }
    }

    ecs.defineState('tracking')
      .initial()
      .onEnter(() => {
        ecs.Hidden.set(world, eid)
      })
      .listen(world.events.globalId, ecs.events.REALITY_TRACKING_STATUS, ({data}) => {
        trackingNormal = (data as {status: string}).status === 'NORMAL'
      })
      .listen(world.events.globalId, ecs.events.REALITY_IMAGE_FOUND, updateAnchor)
      .listen(world.events.globalId, ecs.events.REALITY_IMAGE_UPDATED, updateAnchor)
  },
})
