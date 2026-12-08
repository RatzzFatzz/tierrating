package at.pcgamingfreaks.controller;

import at.pcgamingfreaks.model.enums.MediaType;
import at.pcgamingfreaks.model.enums.MediaSource;
import at.pcgamingfreaks.model.UserPrincipal;
import at.pcgamingfreaks.model.dto.TierDTO;
import at.pcgamingfreaks.model.dto.TiersUpdateRequest;
import at.pcgamingfreaks.service.TierlistService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@Slf4j
@RestController
@RequestMapping("tierlist")
@RequiredArgsConstructor
public class TierlistController {
	private final TierlistService tierlistService;

	/**
	 * @return list of tier grades sorted by score
	 */
	@GetMapping("{username}/{service}/{type}")
	public ResponseEntity<List<TierDTO>> getTierlist(@PathVariable String username, @PathVariable MediaSource service, @PathVariable MediaType type) {
		return ResponseEntity.ok(tierlistService.getTierlist(username, service, type));
	}

	@GetMapping("{source}/{type}/defaults")
	public ResponseEntity<List<TierDTO>> getDefaultTierlist(@PathVariable MediaSource source, @PathVariable MediaType type) {
		return ResponseEntity.ok(tierlistService.getDefaultTierlist(source, type));
	}

	@PutMapping("{source}/{type}")
	public void setTierlist(@AuthenticationPrincipal UserPrincipal userPrincipal, @PathVariable MediaSource source,
	                        @PathVariable MediaType type, @RequestBody TiersUpdateRequest request) {
		tierlistService.updateTierlist(userPrincipal.getUsername(), source, type, request.getTiers());
	}
}
