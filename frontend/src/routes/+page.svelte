<script lang="ts">
	import { MapLibreMap, NavigationControl } from 'maplibre-gl';
	import { onMount } from 'svelte';
	import { Button } from '#lib/components/ui/button/index.js';
	import * as Card from '#lib/components/ui/card/index.js';
	import { EXERCISE_URL } from '#lib/config.js';

	let container: HTMLDivElement;
	let backendReachable = $state<boolean>();

	onMount(() => {
		const map = new MapLibreMap({
			container,
			style: 'https://tiles.openfreemap.org/styles/liberty',
			center: [-111.758776, 40.3476],
			zoom: 12
		});
		map.addControl(new NavigationControl());

		fetch('/api/state')
			.then((response) => (backendReachable = response.ok))
			.catch(() => (backendReachable = false));

		return () => map.remove();
	});
</script>

<div bind:this={container} class="h-dvh w-full"></div>

<Card.Root class="absolute top-4 left-4 w-[calc(100%-2rem)] max-w-[420px]">
	<Card.Header>
		<Card.Title>Flight Track Map — exercise starter</Card.Title>
	</Card.Header>
	<Card.Content class="space-y-4 text-sm">
		<p>
			This is your starting point. The backend must be running on port 3000; <code>/api</code> and
			<code>/ws</code> are proxied from this dev server. Read the exercise instructions before you
			write any code, then write your plan in <code>PLAN.md</code> at the repo root (or have Claude write
			it) and commit it. Replace this card with your app.
		</p>
		<Button href={EXERCISE_URL} target="_blank" rel="noreferrer">Read the instructions</Button>
		<p class="text-muted-foreground">
			{#if backendReachable === undefined}
				Backend: checking…
			{:else if backendReachable}
				Backend: connected
			{:else}
				Backend: not reachable — start it on port 3000
			{/if}
		</p>
	</Card.Content>
</Card.Root>
