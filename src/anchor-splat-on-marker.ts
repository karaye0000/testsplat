import * as ecs from '@8thwall/ecs'

type Pose = {position: ecs.math.Vec3; rotation: ecs.math.Quat; scale: number}
type MarkerPose = {
  name: string
  position: ecs.math.Vec3Source
  rotation: ecs.math.QuatSource
  scale: number
}

const secondaryMarker = 'marker2'
const smoothingTimeMs = 120

// Express the primary marker pose in the secondary marker's coordinate system.
const relativePose = (reference: Pose, pose: Pose): Pose => {
  const inverse = reference.rotation.conjugate()
  return {
    position: inverse.timesVec(pose.position.minus(reference.position)).scale(1 / reference.scale),
    rotation: inverse.times(pose.rotation),
    scale: pose.scale / reference.scale,
  }
}

const composePose = (reference: Pose, offset: Pose): Pose => ({
  position: reference.position.plus(reference.rotation.timesVec(offset.position.scale(reference.scale))),
  rotation: reference.rotation.times(offset.rotation),
  scale: reference.scale * offset.scale,
})

ecs.registerComponent({
  name: 'Anchor Splat on Marker',
  schema: {imageTargetName: ecs.string},
  schemaDefaults: {imageTargetName: 'marker'},
  stateMachine: ({world, eid, schemaAttribute}) => {
    const useSecondary = new URLSearchParams(location.search).get('markers') !== 'single'
    const observations = new Map<string, Pose>()
    const status = document.getElementById('marker-status')
    const updateStatus = (message: string) => {
      if (status && status.textContent !== message) {
        status.textContent = message
      }
    }

    let trackingNormal = false
    let primaryCalibrationPose: Pose | undefined
    let secondaryOffset: Pose | undefined
    let activeMarker: string | undefined
    let target: Pose | undefined
    let displayedPose: Pose | undefined
    let lastTick = 0

    const selectAnchor = () => {
      const primaryMarker = schemaAttribute.get(eid).imageTargetName
      const primary = observations.get(primaryMarker)
      const secondary = observations.get(secondaryMarker)

      if (!activeMarker || !observations.has(activeMarker)) {
        activeMarker = primary ? primaryMarker : secondaryOffset && secondary ? secondaryMarker : undefined
      }

      if (activeMarker === primaryMarker && primary) {
        target = primary
      } else if (activeMarker === secondaryMarker && secondaryOffset && secondary) {
        target = composePose(secondary, secondaryOffset)
      }

      if (useSecondary && !secondaryOffset) {
        updateStatus(primaryCalibrationPose
          ? 'Step 2 of 2. Scan marker2.jpg.'
          : 'Step 1 of 2. Scan marker.jpg.')
      } else if (activeMarker) {
        updateStatus(`Aligning with ${activeMarker}.jpg`)
      } else {
        updateStatus(target ? 'World tracking active. No marker in view.' : 'Scan marker.jpg.')
      }
    }

    const observeMarker = ({data}: {data: unknown}) => {
      const {name, position, rotation, scale} = data as MarkerPose
      if (!trackingNormal || !Number.isFinite(scale) || scale <= 0 ||
          (name !== schemaAttribute.get(eid).imageTargetName &&
           !(useSecondary && name === secondaryMarker))) {
        return
      }
      const pose = {
        position: ecs.math.vec3.xyz(position.x, position.y, position.z),
        rotation: ecs.math.quat.xyzw(rotation.x, rotation.y, rotation.z, rotation.w).normalize(),
        scale,
      }
      observations.set(name, pose)

      // Both scans use the same SLAM coordinates, even when the first marker has left the frame.
      if (name === schemaAttribute.get(eid).imageTargetName) {
        primaryCalibrationPose = pose
      } else if (primaryCalibrationPose && !secondaryOffset) {
        secondaryOffset = relativePose(pose, primaryCalibrationPose)
      }
      selectAnchor()
    }

    ecs.defineState('tracking')
      .initial()
      .onEnter(() => {
        ecs.Hidden.set(world, eid)
        updateStatus('Starting world tracking…')
      })
      .onTick(() => {
        if (!trackingNormal || !target) {
          return
        }
        const now = performance.now()
        const blend = 1 - Math.exp(-(now - lastTick) / smoothingTimeMs)
        const firstPose = !displayedPose
        displayedPose = displayedPose ? {
          position: displayedPose.position.plus(target.position.minus(displayedPose.position).scale(blend)),
          rotation: displayedPose.rotation.slerp(target.rotation, blend),
          scale: displayedPose.scale + (target.scale - displayedPose.scale) * blend,
        } : target
        lastTick = now

        const {position, rotation, scale} = displayedPose
        world.setPosition(eid, position.x, position.y, position.z)
        world.setQuaternion(eid, rotation.x, rotation.y, rotation.z, rotation.w)
        world.setScale(eid, scale, scale, scale)
        if (firstPose) {
          ecs.Hidden.remove(world, eid)
        }
      })
      .listen(world.events.globalId, ecs.events.REALITY_TRACKING_STATUS, ({data}) => {
        trackingNormal = (data as {status: string}).status === 'NORMAL'
        if (trackingNormal) {
          lastTick = performance.now()
          selectAnchor()
        } else {
          observations.clear()
          primaryCalibrationPose = undefined
          activeMarker = undefined
          updateStatus('Recovering world tracking…')
        }
      })
      .listen(world.events.globalId, ecs.events.REALITY_IMAGE_FOUND, observeMarker)
      .listen(world.events.globalId, ecs.events.REALITY_IMAGE_UPDATED, observeMarker)
      .listen(world.events.globalId, ecs.events.REALITY_IMAGE_LOST, ({data}) => {
        if (observations.delete((data as {name: string}).name)) {
          selectAnchor()
        }
      })
  },
})
