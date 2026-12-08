package at.pcgamingfreaks.controller;

import at.pcgamingfreaks.config.ThirdPartyConfig;
import at.pcgamingfreaks.config.ThirdPartyServiceConfig;
import at.pcgamingfreaks.model.enums.MediaSource;
import at.pcgamingfreaks.model.dto.ThirdPartyInfoResponseDTO;
import at.pcgamingfreaks.service.info.ThirdPartyInfoFactory;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.lang.reflect.InvocationTargetException;
import java.lang.reflect.Method;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

@Slf4j
@RestController
@RequestMapping("info")
@RequiredArgsConstructor
public class ThirdPartyInfoController {
	private final ThirdPartyInfoFactory thirdPartyInfoFactory;
	private final ThirdPartyConfig thirdPartyConfig;
	private final Pattern configValidPattern = Pattern.compile("get(?<source>.*)");

	@GetMapping("{source}")
	public ResponseEntity<ThirdPartyInfoResponseDTO> info(@PathVariable MediaSource source) {
		return ResponseEntity.ok(thirdPartyInfoFactory.getProvider(source).info());
	}

	@GetMapping("sources")
	public ResponseEntity<List<String>> getAvailableSources() throws InvocationTargetException, IllegalAccessException {
		List<MediaSource> sources = new ArrayList<>();
		Method[] methods = thirdPartyConfig.getClass().getMethods();
		for (Method method : methods) {
			if (Arrays.asList(method.getReturnType().getInterfaces()).contains(ThirdPartyServiceConfig.class)) {
				ThirdPartyServiceConfig sourceConfig = (ThirdPartyServiceConfig) method.invoke(thirdPartyConfig);
				Matcher matcher = configValidPattern.matcher(method.getName());
				if (sourceConfig.isValid() && matcher.find()) {
					sources.add(MediaSource.from(matcher.group("source")));
				}
			}
		}
		sources.remove(MediaSource.TMDB); // only cover image provider and should therefore not be included
		return ResponseEntity.ok(sources.stream().map(MediaSource::name).toList());
	}
}
