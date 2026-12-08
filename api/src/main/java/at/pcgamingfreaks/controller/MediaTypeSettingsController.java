package at.pcgamingfreaks.controller;

import at.pcgamingfreaks.model.UserPrincipal;
import at.pcgamingfreaks.model.dto.MediaTypeSettingsDTO;
import at.pcgamingfreaks.model.enums.MediaSource;
import at.pcgamingfreaks.model.enums.MediaType;
import at.pcgamingfreaks.service.MediaTypeSettingsService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequiredArgsConstructor
@RequestMapping("media-type-settings")
public class MediaTypeSettingsController {
	private final MediaTypeSettingsService mediaTypeSettingsService;

	@GetMapping("{source}/{type}")
	public MediaTypeSettingsDTO get(@AuthenticationPrincipal UserPrincipal userPrincipal, @PathVariable MediaSource source, @PathVariable MediaType type) {
		return mediaTypeSettingsService.get(userPrincipal.getUsername(), source, type);
	}

	@PatchMapping("{source}/{type}")
	public MediaTypeSettingsDTO update(@AuthenticationPrincipal UserPrincipal userPrincipal, @PathVariable MediaSource source,
	                                   @PathVariable MediaType type, @RequestBody MediaTypeSettingsDTO updates) {
		return mediaTypeSettingsService.update(userPrincipal.getUsername(), source, type, updates);
	}
}